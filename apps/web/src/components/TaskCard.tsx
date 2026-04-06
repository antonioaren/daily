"use client";

import React, { useState } from "react";
import { useDraggable, type DraggableAttributes, type DraggableSyntheticListeners } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@daily/shared";
import { formatDuration } from "@daily/shared";
import { useTasks } from "@/hooks/useTasks";
import { TaskEditModal } from "./TaskEditModal";

interface TaskCardProps {
  task: Task;
  fillHeight?: boolean;
}

interface TaskCardBaseProps {
  task: Task;
  nodeRef: (node: HTMLElement | null) => void;
  style: React.CSSProperties | undefined;
  listeners: DraggableSyntheticListeners;
  attributes: DraggableAttributes;
  isDragging: boolean;
  fillHeight?: boolean;
}

function TaskCardBase({
  task,
  nodeRef,
  style,
  listeners,
  attributes,
  isDragging,
  fillHeight,
}: TaskCardBaseProps) {
  const { updateTask, deleteTask } = useTasks();
  const [isEditing, setIsEditing] = useState(false);

  function toggleCompleted() {
    updateTask(task.id, { isCompleted: !task.isCompleted });
  }

  function toggleImportant() {
    updateTask(task.id, { isImportant: !task.isImportant });
  }

  return (
    <div
      ref={nodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`group flex items-start gap-2 p-2.5 rounded-lg border transition-all cursor-grab active:cursor-grabbing ${
        fillHeight ? "h-full" : ""
      } ${
        isDragging
          ? "opacity-50 border-amber bg-navy-600 shadow-lg"
          : "border-navy-600 bg-navy-700 hover:border-amber/50 hover:bg-navy-600"
      } ${task.isCompleted ? "opacity-60" : ""}`}
    >
      {/* Checkbox */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleCompleted();
        }}
        className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-amber ${
          task.isCompleted
            ? "bg-amber border-amber"
            : "border-navy-500 hover:border-amber"
        }`}
        aria-label={task.isCompleted ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.isCompleted && (
          <svg
            className="w-3 h-3 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>

      {/* Title */}
      <span
        onClick={(e) => {
          e.stopPropagation();
          setIsEditing(true);
        }}
        className={`flex-1 text-sm truncate cursor-pointer hover:text-amber-light transition-colors ${
          task.isCompleted
            ? "line-through text-navy-500"
            : "text-white"
        }`}
      >
        {task.title}
      </span>

      {/* Duration badge */}
      {task.duration && (
        <span className="flex-shrink-0 text-xs px-1.5 py-0.5 bg-navy-800 text-amber-light rounded">
          {formatDuration(task.duration)}
        </span>
      )}

      {/* Due date badge */}
      {task.dueDate && (
        <span className="flex-shrink-0 text-xs px-1.5 py-0.5 bg-navy-800 text-amber-light/70 rounded">
          {task.dueDate.slice(0, 10)}
        </span>
      )}

      {/* Important star */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleImportant();
        }}
        className="flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-amber rounded transition-colors"
        aria-label={task.isImportant ? "Unmark as important" : "Mark as important"}
      >
        <svg
          className={`w-4 h-4 transition-colors ${
            task.isImportant
              ? "text-gold fill-gold"
              : "text-navy-500 hover:text-gold"
          }`}
          viewBox="0 0 24 24"
          fill={task.isImportant ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      </button>

      {/* Delete button - visible on hover */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          deleteTask(task.id);
        }}
        className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-navy-500 hover:text-red-400 transition-all focus:outline-none focus:ring-2 focus:ring-red-400 rounded"
        aria-label="Delete task"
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
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

      {isEditing && (
        <TaskEditModal
          task={task}
          onSave={updateTask}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}

export function TaskCard({ task, fillHeight }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: { task },
    });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <TaskCardBase
      task={task}
      nodeRef={setNodeRef}
      style={style}
      listeners={listeners}
      attributes={attributes}
      isDragging={isDragging}
      fillHeight={fillHeight}
    />
  );
}

export function SortableTaskCard({ task }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <TaskCardBase
      task={task}
      nodeRef={setNodeRef}
      style={style}
      listeners={listeners}
      attributes={attributes}
      isDragging={isDragging}
    />
  );
}
