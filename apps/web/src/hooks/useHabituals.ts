"use client";

import { useEffect } from "react";
import { useHabitualStore } from "@/stores/habitual-store";

export function useHabituals() {
  const {
    habituals,
    isLoading,
    error,
    fetchHabituals,
    createHabitual,
    updateHabitual,
    deleteHabitual,
  } = useHabitualStore();

  useEffect(() => {
    fetchHabituals();
  }, [fetchHabituals]);

  return {
    habituals,
    isLoading,
    error,
    createHabitual,
    updateHabitual,
    deleteHabitual,
  };
}
