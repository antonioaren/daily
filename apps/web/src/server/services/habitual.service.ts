import { prisma } from "@daily/database";
import type { CreateHabitualInput, UpdateHabitualInput } from "@daily/shared";

export async function getHabituals(userId: string) {
  const habituals = await prisma.habitual.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });

  return habituals;
}

export async function createHabitual(
  userId: string,
  data: CreateHabitualInput,
) {
  const habitual = await prisma.habitual.create({
    data: {
      title: data.title,
      duration: data.duration,
      daysOfWeek: data.daysOfWeek,
      userId,
    },
  });

  return habitual;
}

export async function updateHabitual(
  userId: string,
  habitualId: string,
  data: UpdateHabitualInput,
) {
  const existing = await prisma.habitual.findFirst({
    where: { id: habitualId, userId },
  });

  if (!existing) {
    const error = new Error("Habitual not found");
    (error as any).statusCode = 404;
    throw error;
  }

  const updateData: Record<string, unknown> = {};

  if (data.title !== undefined) updateData.title = data.title;
  if (data.duration !== undefined) updateData.duration = data.duration;
  if (data.daysOfWeek !== undefined) updateData.daysOfWeek = data.daysOfWeek;

  const habitual = await prisma.habitual.update({
    where: { id: habitualId },
    data: updateData,
  });

  return habitual;
}

export async function deleteHabitual(
  userId: string,
  habitualId: string,
): Promise<boolean> {
  const existing = await prisma.habitual.findFirst({
    where: { id: habitualId, userId },
  });

  if (!existing) {
    return false;
  }

  await prisma.habitual.delete({ where: { id: habitualId } });
  return true;
}
