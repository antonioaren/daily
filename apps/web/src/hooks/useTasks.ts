"use client";

import { useMemo } from "react";
import { useTaskStore } from "@/stores/task-store";

export function useTasks() {
  const {
    tasks,
    selectedDate,
    isLoading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
    setSelectedDate,
    navigateDay,
  } = useTaskStore();

  const inboxTasks = useMemo(
    () => tasks.filter((t) => !t.time && !t.isImportant).sort((a, b) => a.sortOrder - b.sortOrder),
    [tasks]
  );

  const importantTasks = useMemo(
    () => tasks.filter((t) => t.isImportant && !t.time),
    [tasks]
  );

  const scheduledTasks = useMemo(
    () => tasks.filter((t) => t.time !== null),
    [tasks]
  );

  return {
    tasks,
    selectedDate,
    isLoading,
    error,
    inboxTasks,
    importantTasks,
    scheduledTasks,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
    setSelectedDate,
    navigateDay,
  };
}
