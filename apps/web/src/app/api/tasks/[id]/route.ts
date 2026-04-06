import { NextResponse } from "next/server";
import { updateTaskSchema } from "@daily/shared";
import { apiHandler } from "@/server/lib/api-handler";
import { validateBody } from "@/server/lib/validate";
import { requireAuth } from "@/server/lib/require-auth";
import * as taskService from "@/server/services/task.service";

export const PATCH = apiHandler(async (request, context) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  const data = await validateBody(updateTaskSchema, request);
  const task = await taskService.updateTask(auth.userId, id, data);

  return NextResponse.json(task);
});

export const DELETE = apiHandler(async (request, context) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { id } = await context.params;
  const deleted = await taskService.deleteTask(auth.userId, id);

  if (!deleted) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
});
