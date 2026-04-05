import { prisma } from "@daily/database";
import type { CreateTaskInput, UpdateTaskInput } from "@daily/shared";
import { today } from "@daily/shared";

export async function getTasksByDate(userId: string, date: string) {
  const tasks = await prisma.task.findMany({
    where: {
      userId,
      date: new Date(date + "T00:00:00.000Z"),
    },
    orderBy: [{ time: "asc" }, { createdAt: "asc" }],
  });

  return tasks;
}

export async function createTask(userId: string, data: CreateTaskInput) {
  const taskDate = data.date || today();

  const task = await prisma.task.create({
    data: {
      title: data.title,
      date: new Date(taskDate + "T00:00:00.000Z"),
      time: data.time ?? null,
      duration: data.duration ?? null,
      isImportant: data.isImportant ?? false,
      dueDate: data.dueDate
        ? new Date(data.dueDate + "T00:00:00.000Z")
        : null,
      userId,
    },
  });

  return task;
}

export async function updateTask(
  userId: string,
  taskId: string,
  data: UpdateTaskInput,
) {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!existing) {
    const error = new Error("Task not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const updateData: Record<string, unknown> = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.time !== undefined) updateData.time = data.time;
  if (data.duration !== undefined) updateData.duration = data.duration;
  if (data.isImportant !== undefined) updateData.isImportant = data.isImportant;
  if (data.isCompleted !== undefined) updateData.isCompleted = data.isCompleted;
  if (data.dueDate !== undefined) {
    updateData.dueDate = data.dueDate
      ? new Date(data.dueDate + "T00:00:00.000Z")
      : null;
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: updateData,
  });

  return task;
}

export async function deleteTask(
  userId: string,
  taskId: string,
): Promise<boolean> {
  const existing = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!existing) {
    return false;
  }

  await prisma.task.delete({ where: { id: taskId } });
  return true;
}
