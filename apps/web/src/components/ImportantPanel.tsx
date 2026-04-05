"use client";

import { useDroppable } from "@dnd-kit/core";
import { useTasks } from "@/hooks/useTasks";
import { TaskCard } from "./TaskCard";

export function ImportantPanel() {
  const { importantTasks } = useTasks();

  const { setNodeRef, isOver } = useDroppable({
    id: "important",
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl border transition-colors ${
        isOver
          ? "border-gold bg-navy-700/50"
          : "border-navy-600 bg-navy-800"
      }`}
    >
      <div className="px-4 py-3 border-b border-navy-600">
        <h3 className="text-sm font-semibold text-amber-light flex items-center gap-2">
          <svg
            className="w-4 h-4 text-gold fill-gold"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          Important
          {importantTasks.length > 0 && (
            <span className="text-xs text-navy-500 font-normal">
              ({importantTasks.length})
            </span>
          )}
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 min-h-[80px] max-h-[30vh]">
        {importantTasks.length === 0 ? (
          <p className="text-center text-navy-500 text-xs py-4">
            No important tasks
          </p>
        ) : (
          importantTasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </div>
  );
}
