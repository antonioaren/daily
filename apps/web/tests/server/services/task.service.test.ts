import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "../__mocks__/prisma";

vi.mock("@daily/database", () => ({
  prisma,
}));

import * as taskService from "@/server/services/task.service";

describe("task.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getTasksByDate", () => {
    it("returns tasks filtered by userId and date", async () => {
      const mockTasks = [
        {
          id: "task-1",
          title: "Test Task",
          date: new Date("2025-01-15T00:00:00.000Z"),
          time: "09:00",
          duration: 60,
          isImportant: false,
          isCompleted: false,
          dueDate: null,
          calendarEventId: null,
          userId: "user-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prisma.task.findMany.mockResolvedValue(mockTasks);

      const result = await taskService.getTasksByDate("user-1", "2025-01-15");

      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: {
          userId: "user-1",
          date: new Date("2025-01-15T00:00:00.000Z"),
        },
        orderBy: [{ time: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
      });
      expect(result).toEqual(mockTasks);
    });
  });

  describe("createTask", () => {
    it("creates task with minimal data using today's date", async () => {
      const mockTask = {
        id: "task-1",
        title: "New Task",
        date: expect.any(Date),
        time: null,
        duration: null,
        isImportant: false,
        isCompleted: false,
        dueDate: null,
        calendarEventId: null,
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prisma.task.aggregate.mockResolvedValue({ _max: { sortOrder: null } });
      prisma.task.create.mockResolvedValue(mockTask);

      const result = await taskService.createTask("user-1", {
        title: "New Task",
      });

      expect(prisma.task.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          title: "New Task",
          date: expect.any(Date),
          time: null,
          duration: null,
          isImportant: false,
          dueDate: null,
          userId: "user-1",
        }),
      });
      expect(result).toEqual(mockTask);
    });

    it("creates task with all optional fields", async () => {
      const mockTask = {
        id: "task-2",
        title: "Full Task",
        date: new Date("2025-03-20T00:00:00.000Z"),
        time: "14:00",
        duration: 90,
        isImportant: true,
        isCompleted: false,
        dueDate: new Date("2025-03-25T00:00:00.000Z"),
        calendarEventId: null,
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prisma.task.aggregate.mockResolvedValue({ _max: { sortOrder: 2 } });
      prisma.task.create.mockResolvedValue(mockTask);

      const result = await taskService.createTask("user-1", {
        title: "Full Task",
        date: "2025-03-20",
        time: "14:00",
        duration: 90,
        isImportant: true,
        dueDate: "2025-03-25",
      });

      expect(prisma.task.create).toHaveBeenCalledWith({
        data: {
          title: "Full Task",
          date: new Date("2025-03-20T00:00:00.000Z"),
          time: "14:00",
          duration: 90,
          isImportant: true,
          sortOrder: 3,
          dueDate: new Date("2025-03-25T00:00:00.000Z"),
          userId: "user-1",
        },
      });
      expect(result).toEqual(mockTask);
    });
  });

  describe("updateTask", () => {
    it("only updates provided fields", async () => {
      const existingTask = {
        id: "task-1",
        title: "Old Title",
        date: new Date("2025-01-15T00:00:00.000Z"),
        time: "09:00",
        duration: 60,
        isImportant: false,
        isCompleted: false,
        dueDate: null,
        calendarEventId: null,
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedTask = { ...existingTask, isImportant: true };

      prisma.task.findFirst.mockResolvedValue(existingTask);
      prisma.task.update.mockResolvedValue(updatedTask);

      const result = await taskService.updateTask("user-1", "task-1", {
        isImportant: true,
      });

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: "task-1" },
        data: { isImportant: true },
      });
      expect(result.isImportant).toBe(true);
    });
  });

  describe("deleteTask", () => {
    it("returns false for non-existent task", async () => {
      prisma.task.findFirst.mockResolvedValue(null);

      const result = await taskService.deleteTask("user-1", "nonexistent");

      expect(result).toBe(false);
      expect(prisma.task.delete).not.toHaveBeenCalled();
    });

    it("deletes and returns true for existing task", async () => {
      prisma.task.findFirst.mockResolvedValue({
        id: "task-1",
        userId: "user-1",
      });
      prisma.task.delete.mockResolvedValue({});

      const result = await taskService.deleteTask("user-1", "task-1");

      expect(result).toBe(true);
      expect(prisma.task.delete).toHaveBeenCalledWith({
        where: { id: "task-1" },
      });
    });
  });
});
