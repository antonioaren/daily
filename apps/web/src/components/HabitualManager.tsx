"use client";

import { useState } from "react";
import { useHabituals } from "@/hooks/useHabituals";
import { DURATION_OPTIONS, formatDuration } from "@daily/shared";
import type { Habitual } from "@daily/shared";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function HabitualItem({
  habitual,
  onUpdate,
  onDelete,
}: {
  habitual: Habitual;
  onUpdate: (id: string, data: { title?: string; duration?: number; daysOfWeek?: number[] }) => void;
  onDelete: (id: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(habitual.title);
  const [editDuration, setEditDuration] = useState(habitual.duration);
  const [editDays, setEditDays] = useState<number[]>(habitual.daysOfWeek);

  function handleSave() {
    onUpdate(habitual.id, {
      title: editTitle,
      duration: editDuration,
      daysOfWeek: editDays,
    });
    setIsEditing(false);
  }

  function toggleDay(day: number) {
    setEditDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  }

  if (isEditing) {
    return (
      <div className="p-3 bg-navy-700 rounded-lg border border-navy-600 space-y-3">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber"
        />

        <select
          value={editDuration}
          onChange={(e) => setEditDuration(Number(e.target.value))}
          className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber"
        >
          {DURATION_OPTIONS.map((d) => (
            <option key={d} value={d}>
              {formatDuration(d)}
            </option>
          ))}
        </select>

        <div className="flex gap-1">
          {DAY_LABELS.map((label, index) => (
            <button
              key={index}
              onClick={() => toggleDay(index)}
              className={`px-2 py-1 text-xs rounded transition-colors focus:outline-none focus:ring-2 focus:ring-amber ${
                editDays.includes(index)
                  ? "bg-amber text-white"
                  : "bg-navy-900 text-navy-500 hover:text-amber-light"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleSave}
            className="px-3 py-1.5 bg-amber hover:bg-amber-dark text-white text-sm rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Save
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="px-3 py-1.5 bg-navy-600 hover:bg-navy-500 text-amber-light text-sm rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-3 bg-navy-700 rounded-lg border border-navy-600 group">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="text-white text-sm font-medium">
            {habitual.title}
          </span>
          <span className="text-xs px-1.5 py-0.5 bg-navy-800 text-amber-light rounded">
            {formatDuration(habitual.duration)}
          </span>
        </div>
        <div className="flex gap-1 mt-1.5">
          {DAY_LABELS.map((label, index) => (
            <span
              key={index}
              className={`text-xs px-1.5 py-0.5 rounded ${
                habitual.daysOfWeek.includes(index)
                  ? "bg-amber/20 text-amber-light"
                  : "bg-navy-800 text-navy-500"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setIsEditing(true)}
          className="p-1.5 text-amber-light hover:text-amber hover:bg-navy-600 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          aria-label="Edit habitual"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </button>
        <button
          onClick={() => onDelete(habitual.id)}
          className="p-1.5 text-navy-500 hover:text-red-400 hover:bg-navy-600 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
          aria-label="Delete habitual"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function HabitualManager() {
  const { habituals, isLoading, createHabitual, updateHabitual, deleteHabitual } =
    useHabituals();
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDuration, setNewDuration] = useState(30);
  const [newDays, setNewDays] = useState<number[]>([1, 2, 3, 4, 5]);

  function toggleDay(day: number) {
    setNewDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  }

  async function handleCreate() {
    if (!newTitle.trim()) return;
    await createHabitual({
      title: newTitle.trim(),
      duration: newDuration,
      daysOfWeek: newDays,
    });
    setNewTitle("");
    setNewDuration(30);
    setNewDays([1, 2, 3, 4, 5]);
    setShowForm(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-amber-light">
          Habitual Tasks
        </h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-3 py-1.5 bg-amber hover:bg-amber-dark text-white text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
        >
          {showForm ? "Cancel" : "Add Habitual"}
        </button>
      </div>

      {showForm && (
        <div className="p-4 bg-navy-700 rounded-xl border border-navy-600 space-y-3">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Habitual title..."
            className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-amber"
          />

          <div>
            <label className="block text-xs text-amber-light/60 mb-1">
              Duration
            </label>
            <select
              value={newDuration}
              onChange={(e) => setNewDuration(Number(e.target.value))}
              className="w-full px-3 py-2 bg-navy-900 border border-navy-600 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber"
            >
              {DURATION_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {formatDuration(d)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-amber-light/60 mb-1">
              Days of Week
            </label>
            <div className="flex gap-1">
              {DAY_LABELS.map((label, index) => (
                <button
                  key={index}
                  onClick={() => toggleDay(index)}
                  className={`px-2.5 py-1.5 text-xs rounded transition-colors focus:outline-none focus:ring-2 focus:ring-amber ${
                    newDays.includes(index)
                      ? "bg-amber text-white"
                      : "bg-navy-900 text-navy-500 hover:text-amber-light"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleCreate}
            disabled={!newTitle.trim()}
            className="w-full py-2 bg-amber hover:bg-amber-dark text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Create Habitual
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="text-center text-navy-500 text-sm py-4">Loading...</p>
      ) : habituals.length === 0 ? (
        <p className="text-center text-navy-500 text-sm py-4">
          No habitual tasks yet. Create one to get started.
        </p>
      ) : (
        <div className="space-y-2">
          {habituals.map((habitual) => (
            <HabitualItem
              key={habitual.id}
              habitual={habitual}
              onUpdate={updateHabitual}
              onDelete={deleteHabitual}
            />
          ))}
        </div>
      )}
    </div>
  );
}
