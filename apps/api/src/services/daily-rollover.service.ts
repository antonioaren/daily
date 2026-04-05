import { prisma } from "@daily/database";
import { tomorrow, getDayOfWeek } from "@daily/shared";

export async function rolloverForUser(userId: string, fromDate: string) {
  const incompleteTasks = await prisma.task.findMany({
    where: {
      userId,
      date: new Date(fromDate + "T00:00:00.000Z"),
      isCompleted: false,
    },
  });

  const nextDate = tomorrow(fromDate);

  for (const task of incompleteTasks) {
    await prisma.task.update({
      where: { id: task.id },
      data: {
        date: new Date(nextDate + "T00:00:00.000Z"),
        time: null,
      },
    });
  }

  return { movedCount: incompleteTasks.length };
}

export async function injectHabituals(userId: string, date: string) {
  const dayOfWeek = getDayOfWeek(date);

  const habituals = await prisma.habitual.findMany({
    where: { userId },
  });

  const matchingHabituals = habituals.filter((h) =>
    h.daysOfWeek.includes(dayOfWeek),
  );

  const tasks = [];
  for (const habitual of matchingHabituals) {
    const task = await prisma.task.create({
      data: {
        title: habitual.title,
        date: new Date(date + "T00:00:00.000Z"),
        duration: habitual.duration,
        isImportant: false,
        isCompleted: false,
        userId,
      },
    });
    tasks.push(task);
  }

  return { injectedCount: tasks.length };
}

export async function rolloverAllUsers(fromDate: string) {
  const users = await prisma.user.findMany({ select: { id: true } });

  const results = [];
  for (const user of users) {
    const result = await rolloverForUser(user.id, fromDate);
    results.push({ userId: user.id, ...result });
  }

  return results;
}
