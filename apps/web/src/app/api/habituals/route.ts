import { NextResponse } from "next/server";
import { createHabitualSchema } from "@daily/shared";
import { apiHandler } from "@/server/lib/api-handler";
import { validateBody } from "@/server/lib/validate";
import { requireAuth } from "@/server/lib/require-auth";
import * as habitualService from "@/server/services/habitual.service";

export const GET = apiHandler(async () => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const habituals = await habitualService.getHabituals(auth.userId);
  return NextResponse.json(habituals);
});

export const POST = apiHandler(async (request) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const data = await validateBody(createHabitualSchema, request);
  const habitual = await habitualService.createHabitual(auth.userId, data);

  return NextResponse.json(habitual, { status: 201 });
});
