import { NextResponse } from "next/server";
import jwt, { type SignOptions } from "jsonwebtoken";
import { apiHandler } from "@/server/lib/api-handler";
import { getRefreshTokenFromCookies, setAuthCookies } from "@/server/lib/auth";
import { env } from "@/server/env";

export const POST = apiHandler(async () => {
  const refreshToken = await getRefreshTokenFromCookies();

  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  try {
    const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as { userId: string };
    const accessToken = jwt.sign({ userId: payload.userId }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRY,
    } as SignOptions);

    await setAuthCookies(accessToken, refreshToken);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid refresh token" }, { status: 401 });
  }
});
