import cron from "node-cron";
import { formatDate } from "@daily/shared";
import * as rolloverService from "../services/daily-rollover.service.js";

export function setupDailyRolloverJob() {
  // Run at midnight every day
  cron.schedule("0 0 * * *", async () => {
    console.log("[cron] Starting daily rollover...");

    try {
      const now = new Date();
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);

      const yesterdayStr = formatDate(yesterday);
      const todayStr = formatDate(now);

      // Rollover incomplete tasks from yesterday
      const rolloverResults =
        await rolloverService.rolloverAllUsers(yesterdayStr);
      console.log("[cron] Rollover results:", rolloverResults);

      // Inject habituals for today
      const users = rolloverResults.map((r) => r.userId);
      for (const userId of users) {
        const injectResult = await rolloverService.injectHabituals(
          userId,
          todayStr,
        );
        console.log(
          `[cron] Injected ${injectResult.injectedCount} habituals for user ${userId}`,
        );
      }

      console.log("[cron] Daily rollover complete.");
    } catch (err) {
      console.error("[cron] Daily rollover failed:", err);
    }
  });

  console.log("[cron] Daily rollover job scheduled (0 0 * * *)");
}
