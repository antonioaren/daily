import { NextResponse } from "next/server";
import { apiHandler } from "@/server/lib/api-handler";
import { requireAuth } from "@/server/lib/require-auth";
import * as calendarService from "@/server/services/calendar.service";

export const POST = apiHandler(async (request, context) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { taskId } = await context.params;
  const result = await calendarService.syncTaskToCalendar(auth.userId, taskId);

  return NextResponse.json(result);
});

export const DELETE = apiHandler(async (request, context) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { taskId } = await context.params;
  const result = await calendarService.removeFromCalendar(auth.userId, taskId);

  return NextResponse.json(result);
});
