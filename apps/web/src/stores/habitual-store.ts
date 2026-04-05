"use client";

import { create } from "zustand";
import type { Habitual, CreateHabitualInput, UpdateHabitualInput } from "@daily/shared";
import { habitualApi } from "@/lib/api";

interface HabitualState {
  habituals: Habitual[];
  isLoading: boolean;
  error: string | null;
}

interface HabitualActions {
  fetchHabituals: () => Promise<void>;
  createHabitual: (data: CreateHabitualInput) => Promise<void>;
  updateHabitual: (id: string, data: UpdateHabitualInput) => Promise<void>;
  deleteHabitual: (id: string) => Promise<void>;
}

export const useHabitualStore = create<HabitualState & HabitualActions>(
  (set, get) => ({
    habituals: [],
    isLoading: false,
    error: null,

    fetchHabituals: async () => {
      set({ isLoading: true, error: null });
      try {
        const habituals = await habitualApi.getAll();
        set({ habituals, isLoading: false });
      } catch (error) {
        set({
          error:
            error instanceof Error ? error.message : "Failed to fetch habituals",
          isLoading: false,
        });
      }
    },

    createHabitual: async (data: CreateHabitualInput) => {
      try {
        const habitual = await habitualApi.create(data);
        set((state) => ({ habituals: [...state.habituals, habitual] }));
      } catch (error) {
        set({
          error:
            error instanceof Error
              ? error.message
              : "Failed to create habitual",
        });
      }
    },

    updateHabitual: async (id: string, data: UpdateHabitualInput) => {
      const previousHabituals = get().habituals;
      set((state) => ({
        habituals: state.habituals.map((h) =>
          h.id === id ? { ...h, ...data } : h
        ),
      }));

      try {
        const updated = await habitualApi.update(id, data);
        set((state) => ({
          habituals: state.habituals.map((h) =>
            h.id === id ? updated : h
          ),
        }));
      } catch (error) {
        set({ habituals: previousHabituals });
        set({
          error:
            error instanceof Error
              ? error.message
              : "Failed to update habitual",
        });
      }
    },

    deleteHabitual: async (id: string) => {
      const previousHabituals = get().habituals;
      set((state) => ({
        habituals: state.habituals.filter((h) => h.id !== id),
      }));

      try {
        await habitualApi.delete(id);
      } catch (error) {
        set({ habituals: previousHabituals });
        set({
          error:
            error instanceof Error
              ? error.message
              : "Failed to delete habitual",
        });
      }
    },
  })
);
