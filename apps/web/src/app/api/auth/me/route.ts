import { NextResponse } from "next/server";
import { apiHandler } from "@/server/lib/api-handler";
import { requireAuth } from "@/server/lib/require-auth";
import * as authService from "@/server/services/auth.service";

export const GET = apiHandler(async () => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const user = await authService.getUserById(auth.userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user });
});
