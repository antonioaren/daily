export interface User {
  id: string;
  email: string;
  googleConnected?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:mm
  duration: number | null; // minutes
  isImportant: boolean;
  isCompleted: boolean;
  dueDate: string | null; // YYYY-MM-DD
  sortOrder: number;
  calendarEventId: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Habitual {
  id: string;
  title: string;
  duration: number; // minutes
  daysOfWeek: number[]; // 0=Sun, 1=Mon, ..., 6=Sat
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface CreateTaskInput {
  title: string;
  date?: string;
  time?: string;
  duration?: number;
  isImportant?: boolean;
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  time?: string | null;
  duration?: number | null;
  isImportant?: boolean;
  isCompleted?: boolean;
  dueDate?: string | null;
}

export interface CreateHabitualInput {
  title: string;
  duration: number;
  daysOfWeek: number[];
}

export interface UpdateHabitualInput {
  title?: string;
  duration?: number;
  daysOfWeek?: number[];
}
