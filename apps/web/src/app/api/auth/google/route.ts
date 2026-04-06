import { NextResponse } from "next/server";
import { apiHandler } from "@/server/lib/api-handler";
import { requireAuth } from "@/server/lib/require-auth";
import * as authService from "@/server/services/auth.service";

export const GET = apiHandler(async () => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const url = authService.getGoogleAuthUrl({ flow: "link", userId: auth.userId });
  return NextResponse.redirect(url);
});
