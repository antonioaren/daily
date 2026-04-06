import { NextResponse } from "next/server";
import { reorderTasksSchema } from "@daily/shared";
import { apiHandler } from "@/server/lib/api-handler";
import { validateBody } from "@/server/lib/validate";
import { requireAuth } from "@/server/lib/require-auth";
import * as taskService from "@/server/services/task.service";

export const PUT = apiHandler(async (request) => {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { taskIds } = await validateBody(reorderTasksSchema, request);
  await taskService.reorderTasks(auth.userId, taskIds);

  return new NextResponse(null, { status: 204 });
});
