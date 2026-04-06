import { NextResponse } from "next/server";
import jwt, { type SignOptions } from "jsonwebtoken";
import { getAuthFromCookies, getRefreshTokenFromCookies, setAuthCookies } from "./auth";
import { env } from "../env";

export async function requireAuth(): Promise<{ userId: string } | NextResponse> {
  const auth = await getAuthFromCookies();
  if (auth) return auth;

  // Try refreshing with the refresh token
  const refreshToken = await getRefreshTokenFromCookies();
  if (refreshToken) {
    try {
      const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { userId: string };
      const newAccessToken = jwt.sign({ userId: payload.userId }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRY,
      } as SignOptions);
      await setAuthCookies(newAccessToken, refreshToken);
      return { userId: payload.userId };
    } catch {
      // Refresh token also invalid
    }
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
