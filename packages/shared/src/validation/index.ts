import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const DURATION_VALUES = Array.from({ length: 32 }, (_, i) => (i + 1) * 15);

export const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required"),
});

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  date: z.string().regex(dateRegex, "Date must be YYYY-MM-DD").optional(),
  time: z.string().regex(timeRegex, "Time must be HH:mm").optional(),
  duration: z
    .number()
    .int()
    .refine((v) => DURATION_VALUES.includes(v), "Duration must be 15-480 in 15min steps")
    .optional(),
  isImportant: z.boolean().optional(),
  dueDate: z.string().regex(dateRegex, "Due date must be YYYY-MM-DD").optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  time: z.string().regex(timeRegex, "Time must be HH:mm").nullable().optional(),
  duration: z
    .number()
    .int()
    .refine((v) => DURATION_VALUES.includes(v), "Duration must be 15-480 in 15min steps")
    .nullable()
    .optional(),
  isImportant: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
  dueDate: z.string().regex(dateRegex, "Due date must be YYYY-MM-DD").nullable().optional(),
});

export const createHabitualSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  duration: z
    .number()
    .int()
    .refine((v) => DURATION_VALUES.includes(v), "Duration must be 15-480 in 15min steps"),
  daysOfWeek: z
    .array(z.number().int().min(0).max(6))
    .min(1, "At least one day required")
    .max(7),
});

export const updateHabitualSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  duration: z
    .number()
    .int()
    .refine((v) => DURATION_VALUES.includes(v), "Duration must be 15-480 in 15min steps")
    .optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).max(7).optional(),
});

export const reorderTasksSchema = z.object({
  taskIds: z.array(z.string().uuid()).min(1),
});

export const dateQuerySchema = z.object({
  date: z.string().regex(dateRegex, "Date must be YYYY-MM-DD"),
});
