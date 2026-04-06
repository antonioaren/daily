import { NextResponse } from "next/server";
import * as authService from "@/server/services/auth.service";

export async function GET() {
  const url = authService.getGoogleAuthUrl({ flow: "signin" });
  return NextResponse.redirect(url);
}
