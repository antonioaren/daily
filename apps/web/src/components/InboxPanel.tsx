"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useTasks } from "@/hooks/useTasks";
import { SortableTaskCard } from "./TaskCard";
import { TaskInput } from "./TaskInput";

export function InboxPanel() {
  const { inboxTasks } = useTasks();

  const { setNodeRef, isOver } = useDroppable({
    id: "inbox",
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl border transition-colors ${
        isOver
          ? "border-amber bg-navy-700/50"
          : "border-navy-600 bg-navy-800"
      }`}
    >
      <div className="px-4 py-3 border-b border-navy-600">
        <h3 className="text-sm font-semibold text-amber-light flex items-center gap-2">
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
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-2.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          Inbox
          {inboxTasks.length > 0 && (
            <span className="text-xs text-navy-500 font-normal">
              ({inboxTasks.length})
            </span>
          )}
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 min-h-[100px] max-h-[40vh]">
        <SortableContext
          items={inboxTasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {inboxTasks.length === 0 ? (
            <p className="text-center text-navy-500 text-xs py-4">
              No tasks in inbox
            </p>
          ) : (
            inboxTasks.map((task) => (
              <SortableTaskCard key={task.id} task={task} />
            ))
          )}
        </SortableContext>
      </div>

      <TaskInput />
    </div>
  );
}
