import { describe, it, expect, vi, beforeEach } from "vitest";
import { prisma } from "../__mocks__/prisma.js";

vi.mock("@daily/database", () => ({
  prisma,
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn().mockResolvedValue("hashed-password"),
    compare: vi.fn(),
  },
}));

vi.mock("jsonwebtoken", () => ({
  default: {
    sign: vi.fn().mockReturnValue("mock-token"),
    verify: vi.fn().mockReturnValue({ userId: "user-1" }),
  },
}));

vi.mock("../../src/config/env.js", () => ({
  env: {
    JWT_SECRET: "test-secret",
    JWT_REFRESH_SECRET: "test-refresh-secret",
    JWT_EXPIRY: "15m",
    JWT_REFRESH_EXPIRY: "7d",
    GOOGLE_CLIENT_ID: "test-client-id",
    GOOGLE_CLIENT_SECRET: "test-client-secret",
    GOOGLE_REDIRECT_URI: "http://localhost:3001/api/auth/google/callback",
  },
}));

import * as authService from "../../src/services/auth.service.js";
import bcrypt from "bcryptjs";

describe("auth.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("register", () => {
    it("creates user with hashed password", async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({
        id: "user-1",
        email: "test@example.com",
        passwordHash: "hashed-password",
        googleTokens: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.register(
        "test@example.com",
        "password123",
      );

      expect(bcrypt.hash).toHaveBeenCalledWith("password123", 12);
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: "test@example.com",
          passwordHash: "hashed-password",
        },
      });
      expect(result).not.toHaveProperty("passwordHash");
      expect(result.email).toBe("test@example.com");
    });
  });

  describe("login", () => {
    it("returns tokens with correct credentials", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: "user-1",
        email: "test@example.com",
        passwordHash: "hashed-password",
        googleTokens: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      (bcrypt.compare as ReturnType<typeof vi.fn>).mockResolvedValue(true);

      const result = await authService.login(
        "test@example.com",
        "password123",
      );

      expect(result.user.email).toBe("test@example.com");
      expect(result).toHaveProperty("accessToken");
      expect(result).toHaveProperty("refreshToken");
    });

    it("throws with wrong password", async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: "user-1",
        email: "test@example.com",
        passwordHash: "hashed-password",
        googleTokens: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      (bcrypt.compare as ReturnType<typeof vi.fn>).mockResolvedValue(false);

      await expect(
        authService.login("test@example.com", "wrong-password"),
      ).rejects.toThrow("Invalid email or password");
    });

    it("throws with non-existent email", async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.login("nonexistent@example.com", "password123"),
      ).rejects.toThrow("Invalid email or password");
    });
  });
});
