"use client";

import { useState } from "react";
import type { Task, UpdateTaskInput } from "@daily/shared";
import { DURATION_OPTIONS, formatDuration } from "@daily/shared";

interface TaskEditModalProps {
  task: Task;
  onSave: (id: string, data: UpdateTaskInput) => void;
  onClose: () => void;
}

export function TaskEditModal({ task, onSave, onClose }: TaskEditModalProps) {
  const [title, setTitle] = useState(task.title);
  const [time, setTime] = useState(task.time || "");
  const [duration, setDuration] = useState<number | "">(task.duration || "");
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : "");
  const [isImportant, setIsImportant] = useState(task.isImportant);

  function handleSave() {
    if (!title.trim()) return;

    const data: UpdateTaskInput = {
      title: title.trim(),
      time: time || null,
      duration: duration || null,
      dueDate: dueDate || null,
      isImportant,
    };

    onSave(task.id, data);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md mx-4 p-5 bg-navy-800 border border-navy-600 rounded-xl shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-semibold text-amber-light">Edit Task</h3>

        {/* Title */}
        <div>
          <label className="block text-xs text-amber-light/60 mb-1">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber"
            autoFocus
          />
        </div>

        {/* Time */}
        <div>
          <label className="block text-xs text-amber-light/60 mb-1">
            Time
          </label>
          <div className="flex gap-2">
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="flex-1 px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber [&::-webkit-calendar-picker-indicator]:invert"
            />
            {time && (
              <button
                onClick={() => setTime("")}
                className="px-3 py-2 bg-navy-700 border border-navy-600 rounded-lg text-navy-500 hover:text-red-400 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-xs text-amber-light/60 mb-1">
            Duration
          </label>
          <select
            value={duration}
            onChange={(e) =>
              setDuration(e.target.value ? Number(e.target.value) : "")
            }
            className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <option value="">None</option>
            {DURATION_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {formatDuration(d)}
              </option>
            ))}
          </select>
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-xs text-amber-light/60 mb-1">
            Due Date
          </label>
          <div className="flex gap-2">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="flex-1 px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber [&::-webkit-calendar-picker-indicator]:invert"
            />
            {dueDate && (
              <button
                onClick={() => setDueDate("")}
                className="px-3 py-2 bg-navy-700 border border-navy-600 rounded-lg text-navy-500 hover:text-red-400 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Important toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsImportant(!isImportant)}
            className="flex items-center gap-2 px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <svg
              className={`w-4 h-4 transition-colors ${
                isImportant
                  ? "text-gold fill-gold"
                  : "text-navy-500"
              }`}
              viewBox="0 0 24 24"
              fill={isImportant ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            <span className={isImportant ? "text-amber-light" : "text-navy-500"}>
              Important
            </span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="flex-1 py-2 bg-amber hover:bg-amber-dark text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Save
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-navy-600 hover:bg-navy-500 text-amber-light text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
