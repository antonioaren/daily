import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "../__mocks__/prisma.js";

vi.mock("@daily/database", () => ({
  prisma,
}));

import * as habitualService from "../../src/services/habitual.service.js";

describe("habitual.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getHabituals", () => {
    it("returns user's habituals", async () => {
      const mockHabituals = [
        {
          id: "hab-1",
          title: "Morning run",
          duration: 60,
          daysOfWeek: [1, 3, 5],
          userId: "user-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: "hab-2",
          title: "Read",
          duration: 30,
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
          userId: "user-1",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prisma.habitual.findMany.mockResolvedValue(mockHabituals);

      const result = await habitualService.getHabituals("user-1");

      expect(prisma.habitual.findMany).toHaveBeenCalledWith({
        where: { userId: "user-1" },
        orderBy: { createdAt: "asc" },
      });
      expect(result).toEqual(mockHabituals);
      expect(result).toHaveLength(2);
    });
  });

  describe("createHabitual", () => {
    it("creates a habitual", async () => {
      const mockHabitual = {
        id: "hab-1",
        title: "Yoga",
        duration: 45,
        daysOfWeek: [1, 3, 5],
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prisma.habitual.create.mockResolvedValue(mockHabitual);

      const result = await habitualService.createHabitual("user-1", {
        title: "Yoga",
        duration: 45,
        daysOfWeek: [1, 3, 5],
      });

      expect(prisma.habitual.create).toHaveBeenCalledWith({
        data: {
          title: "Yoga",
          duration: 45,
          daysOfWeek: [1, 3, 5],
          userId: "user-1",
        },
      });
      expect(result).toEqual(mockHabitual);
    });
  });

  describe("updateHabitual", () => {
    it("updates a habitual", async () => {
      const existing = {
        id: "hab-1",
        title: "Yoga",
        duration: 45,
        daysOfWeek: [1, 3, 5],
        userId: "user-1",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updated = { ...existing, title: "Hot Yoga" };

      prisma.habitual.findFirst.mockResolvedValue(existing);
      prisma.habitual.update.mockResolvedValue(updated);

      const result = await habitualService.updateHabitual(
        "user-1",
        "hab-1",
        { title: "Hot Yoga" },
      );

      expect(prisma.habitual.update).toHaveBeenCalledWith({
        where: { id: "hab-1" },
        data: { title: "Hot Yoga" },
      });
      expect(result.title).toBe("Hot Yoga");
    });
  });

  describe("deleteHabitual", () => {
    it("returns false for non-existent habitual", async () => {
      prisma.habitual.findFirst.mockResolvedValue(null);

      const result = await habitualService.deleteHabitual(
        "user-1",
        "nonexistent",
      );

      expect(result).toBe(false);
      expect(prisma.habitual.delete).not.toHaveBeenCalled();
    });

    it("deletes and returns true for existing habitual", async () => {
      prisma.habitual.findFirst.mockResolvedValue({
        id: "hab-1",
        userId: "user-1",
      });
      prisma.habitual.delete.mockResolvedValue({});

      const result = await habitualService.deleteHabitual("user-1", "hab-1");

      expect(result).toBe(true);
      expect(prisma.habitual.delete).toHaveBeenCalledWith({
        where: { id: "hab-1" },
      });
    });
  });
});
