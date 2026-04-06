import { NextResponse } from "next/server";
import { setAuthCookies } from "@/server/lib/auth";
import * as authService from "@/server/services/auth.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const stateStr = searchParams.get("state");
  const baseUrl = new URL(request.url).origin;

  if (!code || !stateStr) {
    return NextResponse.redirect(`${baseUrl}/login?error=missing_params`);
  }

  try {
    const state = JSON.parse(stateStr);

    if (state.flow === "signin") {
      const result = await authService.handleGoogleSignIn(code);
      await setAuthCookies(result.accessToken, result.refreshToken);
      return NextResponse.redirect(`${baseUrl}/today`);
    } else if (state.flow === "link" && state.userId) {
      await authService.handleGoogleCallback(code, state.userId);
      return NextResponse.redirect(`${baseUrl}/settings?google=connected`);
    } else {
      return NextResponse.redirect(`${baseUrl}/login?error=invalid_state`);
    }
  } catch {
    return NextResponse.redirect(`${baseUrl}/login?error=google_auth_failed`);
  }
}
