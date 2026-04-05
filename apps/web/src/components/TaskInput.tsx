"use client";

import { useState, KeyboardEvent } from "react";
import { useTasks } from "@/hooks/useTasks";

export function TaskInput() {
  const { createTask } = useTasks();
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && title.trim()) {
      e.preventDefault();
      setIsSubmitting(true);
      try {
        await createTask({ title: title.trim() });
        setTitle("");
      } finally {
        setIsSubmitting(false);
      }
    }
  }

  return (
    <div className="px-2 py-2">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add a task..."
        disabled={isSubmitting}
        className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-amber focus:border-transparent transition-colors disabled:opacity-50"
      />
    </div>
  );
}
