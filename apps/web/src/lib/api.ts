import type {
  Task,
  Habitual,
  User,
  CreateTaskInput,
  UpdateTaskInput,
  CreateHabitualInput,
  UpdateHabitualInput,
} from "@daily/shared";

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "same-origin",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Request failed: ${response.status}`);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string) =>
    apiFetch<{ user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiFetch<{ success: boolean }>("/api/auth/logout", {
      method: "POST",
    }),

  me: () =>
    apiFetch<{ user: User }>("/api/auth/me"),
};

// Task API
export const taskApi = {
  getByDate: (date: string) =>
    apiFetch<Task[]>(`/api/tasks?date=${date}`),

  create: (data: CreateTaskInput) =>
    apiFetch<Task>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateTaskInput) =>
    apiFetch<Task>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiFetch<void>(`/api/tasks/${id}`, {
      method: "DELETE",
    }),

  reorder: (taskIds: string[]) =>
    apiFetch<void>("/api/tasks/reorder", {
      method: "PUT",
      body: JSON.stringify({ taskIds }),
    }),
};

// Habitual API
export const habitualApi = {
  getAll: () => apiFetch<Habitual[]>("/api/habituals"),

  create: (data: CreateHabitualInput) =>
    apiFetch<Habitual>("/api/habituals", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateHabitualInput) =>
    apiFetch<Habitual>(`/api/habituals/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiFetch<void>(`/api/habituals/${id}`, {
      method: "DELETE",
    }),
};

// Calendar API
export const calendarApi = {
  sync: (taskId: string) =>
    apiFetch<void>(`/api/calendar/sync/${taskId}`, {
      method: "POST",
    }),

  unsync: (taskId: string) =>
    apiFetch<void>(`/api/calendar/sync/${taskId}`, {
      method: "DELETE",
    }),
};
