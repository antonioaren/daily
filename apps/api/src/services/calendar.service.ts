import { google } from "googleapis";
import { prisma } from "@daily/database";
import { env } from "../config/env.js";

function getOAuth2Client() {
  return new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_REDIRECT_URI,
  );
}

async function getAuthenticatedClient(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !user.googleTokens) {
    const error = new Error("Google account not connected");
    (error as any).statusCode = 400;
    throw error;
  }

  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials(user.googleTokens as any);

  return { oauth2Client, user };
}

export async function syncTaskToCalendar(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!task) {
    const error = new Error("Task not found");
    (error as any).statusCode = 404;
    throw error;
  }

  if (!task.time || !task.duration) {
    const error = new Error("Task must have time and duration to sync");
    (error as any).statusCode = 400;
    throw error;
  }

  const { oauth2Client } = await getAuthenticatedClient(userId);
  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  const dateStr = task.date.toISOString().split("T")[0];
  const startDateTime = `${dateStr}T${task.time}:00`;
  const startDate = new Date(startDateTime);
  const endDate = new Date(startDate.getTime() + task.duration * 60 * 1000);

  const eventBody = {
    summary: task.title,
    start: {
      dateTime: startDate.toISOString(),
    },
    end: {
      dateTime: endDate.toISOString(),
    },
  };

  let eventId = task.calendarEventId;

  if (eventId) {
    await calendar.events.update({
      calendarId: "primary",
      eventId,
      requestBody: eventBody,
    });
  } else {
    const event = await calendar.events.insert({
      calendarId: "primary",
      requestBody: eventBody,
    });
    eventId = event.data.id || null;
  }

  await prisma.task.update({
    where: { id: taskId },
    data: { calendarEventId: eventId },
  });

  return { eventId };
}

export async function removeFromCalendar(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
  });

  if (!task) {
    const error = new Error("Task not found");
    (error as any).statusCode = 404;
    throw error;
  }

  if (!task.calendarEventId) {
    const error = new Error("Task has no calendar event");
    (error as any).statusCode = 400;
    throw error;
  }

  const { oauth2Client } = await getAuthenticatedClient(userId);
  const calendar = google.calendar({ version: "v3", auth: oauth2Client });

  await calendar.events.delete({
    calendarId: "primary",
    eventId: task.calendarEventId,
  });

  await prisma.task.update({
    where: { id: taskId },
    data: { calendarEventId: null },
  });

  return { success: true };
}
