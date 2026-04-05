import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "../__mocks__/prisma.js";

vi.mock("@daily/database", () => ({
  prisma,
}));

import * as rolloverService from "../../src/services/daily-rollover.service.js";

describe("daily-rollover.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("rolloverForUser", () => {
    it("moves incomplete task with time to next day with time cleared", async () => {
      const incompleteTask = {
        id: "task-1",
        title: "Scheduled task",
        date: new Date("2025-01-15T00:00:00.000Z"),
        time: "10:00",
        duration: 60,
        isImportant: false,
        isCompleted: false,
        dueDate: null,
        calendarEventId: null,
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prisma.task.findMany.mockResolvedValue([incompleteTask]);
      prisma.task.update.mockResolvedValue({});

      const result = await rolloverService.rolloverForUser(
        "user-1",
        "2025-01-15",
      );

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: "task-1" },
        data: {
          date: new Date("2025-01-16T00:00:00.000Z"),
          time: null,
        },
      });
      expect(result.movedCount).toBe(1);
    });

    it("moves incomplete important task with time to next day, time cleared, stays important", async () => {
      const importantTask = {
        id: "task-2",
        title: "Important scheduled",
        date: new Date("2025-01-15T00:00:00.000Z"),
        time: "14:00",
        duration: 30,
        isImportant: true,
        isCompleted: false,
        dueDate: null,
        calendarEventId: null,
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prisma.task.findMany.mockResolvedValue([importantTask]);
      prisma.task.update.mockResolvedValue({});

      const result = await rolloverService.rolloverForUser(
        "user-1",
        "2025-01-15",
      );

      // isImportant is not in the update data — it stays as-is on the record
      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: "task-2" },
        data: {
          date: new Date("2025-01-16T00:00:00.000Z"),
          time: null,
        },
      });
      expect(result.movedCount).toBe(1);
    });

    it("moves incomplete important task without time to next day, stays important", async () => {
      const importantInboxTask = {
        id: "task-3",
        title: "Important inbox item",
        date: new Date("2025-01-15T00:00:00.000Z"),
        time: null,
        duration: null,
        isImportant: true,
        isCompleted: false,
        dueDate: null,
        calendarEventId: null,
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prisma.task.findMany.mockResolvedValue([importantInboxTask]);
      prisma.task.update.mockResolvedValue({});

      const result = await rolloverService.rolloverForUser(
        "user-1",
        "2025-01-15",
      );

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: "task-3" },
        data: {
          date: new Date("2025-01-16T00:00:00.000Z"),
          time: null,
        },
      });
      expect(result.movedCount).toBe(1);
    });

    it("does NOT move completed tasks", async () => {
      // Completed tasks are not returned by the query (isCompleted: false filter)
      prisma.task.findMany.mockResolvedValue([]);

      const result = await rolloverService.rolloverForUser(
        "user-1",
        "2025-01-15",
      );

      expect(prisma.task.update).not.toHaveBeenCalled();
      expect(result.movedCount).toBe(0);
    });
  });

  describe("injectHabituals", () => {
    it("creates tasks for habituals matching the day of week", async () => {
      // 2025-01-15 is a Wednesday (day 3)
      const habituals = [
        {
          id: "hab-1",
          title: "Morning run",
          duration: 60,
          daysOfWeek: [1, 3, 5], // Mon, Wed, Fri — matches Wednesday
          userId: "user-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "hab-2",
          title: "Weekend reading",
          duration: 120,
          daysOfWeek: [0, 6], // Sun, Sat — does NOT match Wednesday
          userId: "user-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prisma.habitual.findMany.mockResolvedValue(habituals);
      prisma.task.create.mockResolvedValue({
        id: "new-task-1",
        title: "Morning run",
        date: new Date("2025-01-15T00:00:00.000Z"),
        duration: 60,
        userId: "user-1",
      });

      const result = await rolloverService.injectHabituals(
        "user-1",
        "2025-01-15",
      );

      // Only "Morning run" should be injected (Wed matches [1,3,5])
      expect(prisma.task.create).toHaveBeenCalledTimes(1);
      expect(prisma.task.create).toHaveBeenCalledWith({
        data: {
          title: "Morning run",
          date: new Date("2025-01-15T00:00:00.000Z"),
          duration: 60,
          isImportant: false,
          isCompleted: false,
          userId: "user-1",
        },
      });
      expect(result.injectedCount).toBe(1);
    });
  });
});
