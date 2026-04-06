import type {
  Task,
  Habitual,
  AuthTokens,
  User,
  CreateTaskInput,
  UpdateTaskInput,
  CreateHabitualInput,
  UpdateHabitualInput,
} from "@daily/shared";
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from "./auth";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

let isRefreshing = false;

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !isRefreshing) {
    isRefreshing = true;
    try {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        const refreshResponse = await fetch(`${BASE_URL}/api/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken }),
        });

        if (refreshResponse.ok) {
          const data = await refreshResponse.json();
          setTokens(data.accessToken, refreshToken);

          // Retry the original request with the new token
          headers["Authorization"] = `Bearer ${data.accessToken}`;
          const retryResponse = await fetch(`${BASE_URL}${path}`, {
            ...options,
            headers,
          });

          isRefreshing = false;

          if (!retryResponse.ok) {
            const error = await retryResponse.json().catch(() => ({}));
            throw new Error(error.message || `Request failed: ${retryResponse.status}`);
          }

          return retryResponse.json();
        }
      }

      // Refresh failed — clear tokens
      clearTokens();
      isRefreshing = false;
      throw new Error("Session expired. Please log in again.");
    } catch (error) {
      isRefreshing = false;
      clearTokens();
      throw error;
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `Request failed: ${response.status}`);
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
    apiFetch<AuthTokens & { user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string) =>
    apiFetch<AuthTokens & { user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  refresh: (refreshToken: string) =>
    apiFetch<{ accessToken: string }>("/api/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }),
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
