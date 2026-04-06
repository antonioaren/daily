import { NextResponse } from "next/server";
import { registerSchema } from "@daily/shared";
import { apiHandler } from "@/server/lib/api-handler";
import { validateBody } from "@/server/lib/validate";
import { setAuthCookies } from "@/server/lib/auth";
import * as authService from "@/server/services/auth.service";

export const POST = apiHandler(async (request) => {
  const { email, password } = await validateBody(registerSchema, request);
  const result = await authService.register(email, password);

  await setAuthCookies(result.accessToken, result.refreshToken);

  return NextResponse.json({ user: result.user }, { status: 201 });
});
