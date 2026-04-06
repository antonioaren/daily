import { NextResponse } from "next/server";
import { updateHabitualSchema } from "@daily/shared";
import { apiHandler } from "@/server/lib/api-handler";
import { validateBody } from "@/server/lib/validate";
import { requireAuth } from "@/server/lib/require-auth";
import * as habitualService from "@/server/services/habitual.service";

export const PATCH = apiHandler(async (request, context) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  const data = await validateBody(updateHabitualSchema, request);
  const habitual = await habitualService.updateHabitual(auth.userId, id, data);

  return NextResponse.json(habitual);
});

export const DELETE = apiHandler(async (request, context) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  const deleted = await habitualService.deleteHabitual(auth.userId, id);

  if (!deleted) {
    return NextResponse.json({ error: "Habitual not found" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
});
