"use client";

import { create } from "zustand";
import type { Task, CreateTaskInput, UpdateTaskInput } from "@daily/shared";
import { today, tomorrow, formatDate } from "@daily/shared";
import { taskApi } from "@/lib/api";

interface TaskState {
  tasks: Task[];
  selectedDate: string;
  isLoading: boolean;
  error: string | null;
}

interface TaskActions {
  fetchTasks: () => Promise<void>;
  createTask: (data: CreateTaskInput) => Promise<void>;
  updateTask: (id: string, data: UpdateTaskInput) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  reorderTasks: (taskIds: string[]) => Promise<void>;
  setSelectedDate: (date: string) => void;
  navigateDay: (direction: "prev" | "next") => void;
}

export const useTaskStore = create<TaskState & TaskActions>((set, get) => ({
  tasks: [],
  selectedDate: today(),
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskApi.getByDate(get().selectedDate);
      set({ tasks, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to fetch tasks",
        isLoading: false,
      });
    }
  },

  createTask: async (data: CreateTaskInput) => {
    try {
      const task = await taskApi.create({
        ...data,
        date: data.date || get().selectedDate,
      });
      set((state) => ({ tasks: [...state.tasks, task] }));
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to create task",
      });
    }
  },

  updateTask: async (id: string, data: UpdateTaskInput) => {
    // Optimistic update
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...data } : task
      ),
    }));

    try {
      const updatedTask = await taskApi.update(id, data);
      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id ? updatedTask : task
        ),
      }));
    } catch (error) {
      // Rollback on error
      set({ tasks: previousTasks });
      set({
        error: error instanceof Error ? error.message : "Failed to update task",
      });
    }
  },

  deleteTask: async (id: string) => {
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    }));

    try {
      await taskApi.delete(id);
    } catch (error) {
      set({ tasks: previousTasks });
      set({
        error: error instanceof Error ? error.message : "Failed to delete task",
      });
    }
  },

  reorderTasks: async (taskIds: string[]) => {
    const previousTasks = get().tasks;
    // Optimistic update: reorder tasks to match taskIds order
    set((state) => ({
      tasks: state.tasks.map((task) => {
        const newIndex = taskIds.indexOf(task.id);
        if (newIndex !== -1) {
          return { ...task, sortOrder: newIndex };
        }
        return task;
      }),
    }));

    try {
      await taskApi.reorder(taskIds);
    } catch (error) {
      set({ tasks: previousTasks });
      set({
        error: error instanceof Error ? error.message : "Failed to reorder tasks",
      });
    }
  },

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
  },

  navigateDay: (direction: "prev" | "next") => {
    const current = get().selectedDate;
    if (direction === "next") {
      set({ selectedDate: tomorrow(current) });
    } else {
      const date = new Date(current + "T00:00:00");
      date.setDate(date.getDate() - 1);
      set({ selectedDate: formatDate(date) });
    }
  },
}));
