import { NextResponse } from "next/server";
import { formatDate } from "@daily/shared";
import { env } from "@/server/env";
import * as rolloverService from "@/server/services/daily-rollover.service";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const expectedToken = `Bearer ${env.CRON_SECRET}`;

  if (!env.CRON_SECRET || authHeader !== expectedToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatDate(yesterday);
  const todayStr = formatDate(now);

  console.log(`[cron] Running daily rollover from ${yesterdayStr} to ${todayStr}`);

  const rolloverResults = await rolloverService.rolloverAllUsers(yesterdayStr);

  for (const result of rolloverResults) {
    if (result.movedCount > 0) {
      const injection = await rolloverService.injectHabituals(result.userId, todayStr);
      console.log(
        `[cron] User ${result.userId}: moved ${result.movedCount} tasks, injected ${injection.injectedCount} habituals`,
      );
    }
  }

  return NextResponse.json({ success: true, rolloverResults });
}
