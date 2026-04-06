import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { google } from "googleapis";
import { prisma } from "@daily/database";
import type { AuthTokens } from "@daily/shared";
import { env } from "../env";

const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
];

export async function register(email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    const error = new Error("Email already registered");
    (error as any).statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { email, passwordHash },
  });

  const tokens = generateTokens(user.id);
  const { passwordHash: _, ...userWithoutPassword } = user;
  return { user: { ...userWithoutPassword, googleConnected: !!user.googleTokens }, ...tokens };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const error = new Error("Invalid email or password");
    (error as any).statusCode = 401;
    throw error;
  }

  if (!user.passwordHash) {
    const error = new Error("This account uses Google sign-in. Please sign in with Google.");
    (error as any).statusCode = 401;
    throw error;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const error = new Error("Invalid email or password");
    (error as any).statusCode = 401;
    throw error;
  }

  const tokens = generateTokens(user.id);
  const { passwordHash: _, ...userWithoutPassword } = user;

  return { user: { ...userWithoutPassword, googleConnected: !!user.googleTokens }, ...tokens };
}

export function generateTokens(userId: string): AuthTokens {
  const accessToken = jwt.sign({ userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRY,
  } as SignOptions);

  const refreshToken = jwt.sign({ userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  } as SignOptions);

  return { accessToken, refreshToken };
}

export async function refreshToken(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as {
      userId: string;
    };
    const accessToken = jwt.sign({ userId: payload.userId }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRY,
    } as SignOptions);
    return { accessToken };
  } catch {
    const error = new Error("Invalid refresh token");
    (error as any).statusCode = 401;
    throw error;
  }
}

export async function getUserById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  const { passwordHash: _, ...userWithoutPassword } = user;
  return { ...userWithoutPassword, googleConnected: !!user.googleTokens };
}

function getOAuth2Client() {
  return new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_REDIRECT_URI,
  );
}

export function getGoogleAuthUrl(state: { flow: "signin" } | { flow: "link"; userId: string }): string {
  const oauth2Client = getOAuth2Client();

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: GOOGLE_SCOPES,
    state: JSON.stringify(state),
    prompt: "consent",
  });
}

export async function handleGoogleCallback(code: string, userId: string): Promise<void> {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);

  await prisma.user.update({
    where: { id: userId },
    data: { googleTokens: tokens as any },
  });
}

export async function handleGoogleSignIn(code: string) {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);

  const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
  const { data: googleUser } = await oauth2.userinfo.get();

  if (!googleUser.email) {
    const error = new Error("Could not get email from Google");
    (error as any).statusCode = 400;
    throw error;
  }

  let user = await prisma.user.findUnique({ where: { email: googleUser.email } });

  if (user) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: { googleTokens: tokens as any },
    });
  } else {
    user = await prisma.user.create({
      data: {
        email: googleUser.email,
        googleTokens: tokens as any,
      },
    });
  }

  const jwtTokens = generateTokens(user.id);
  const { passwordHash: _, ...userWithoutPassword } = user;

  return {
    user: { ...userWithoutPassword, googleConnected: true },
    ...jwtTokens,
  };
}
