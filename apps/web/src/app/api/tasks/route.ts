import { NextResponse } from "next/server";
import { createTaskSchema, dateQuerySchema } from "@daily/shared";
import { apiHandler } from "@/server/lib/api-handler";
import { validateBody, validateQuery } from "@/server/lib/validate";
import { requireAuth } from "@/server/lib/require-auth";
import * as taskService from "@/server/services/task.service";

export const GET = apiHandler(async (request) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { searchParams } = new URL(request.url);
  const { date } = validateQuery(dateQuerySchema, { date: searchParams.get("date") || "" });
  const tasks = await taskService.getTasksByDate(auth.userId, date);

  return NextResponse.json(tasks);
});

export const POST = apiHandler(async (request) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const data = await validateBody(createTaskSchema, request);
  const task = await taskService.createTask(auth.userId, data);

  return NextResponse.json(task, { status: 201 });
});
