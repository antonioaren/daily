"use client";

import { useDroppable } from "@dnd-kit/core";
import { useTasks } from "@/hooks/useTasks";
import { TIMELINE_HOURS, formatDuration, today } from "@daily/shared";
import { TaskCard } from "./TaskCard";
import { useEffect, useState } from "react";

function TimeSlot({ hour }: { hour: number }) {
  const { scheduledTasks } = useTasks();
  const timeStr = `${hour.toString().padStart(2, "0")}:00`;
  const displayTime =
    hour === 0
      ? "12 AM"
      : hour < 12
        ? `${hour} AM`
        : hour === 12
          ? "12 PM"
          : `${hour - 12} PM`;

  const slotTasks = scheduledTasks.filter((t) => {
    if (!t.time) return false;
    const taskHour = parseInt(t.time.split(":")[0], 10);
    return taskHour === hour;
  });

  const { setNodeRef, isOver } = useDroppable({
    id: `time-${timeStr}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex gap-3 min-h-[64px] transition-colors ${
        isOver ? "bg-navy-600/40" : ""
      }`}
    >
      {/* Time label */}
      <div className="flex-shrink-0 w-16 pt-1 text-right">
        <span className="text-xs font-medium text-amber-light/60">
          {displayTime}
        </span>
      </div>

      {/* Vertical line */}
      <div className="flex-shrink-0 w-px bg-navy-600 relative">
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-navy-600" />
      </div>

      {/* Task area */}
      <div className="flex-1 py-1 pl-3 border-t border-navy-700/50 min-h-[64px]">
        <div className="space-y-1">
          {slotTasks.map((task) => (
            <div
              key={task.id}
              style={{
                minHeight: task.duration
                  ? `${Math.max(40, (task.duration / 60) * 64)}px`
                  : undefined,
              }}
            >
              <TaskCard task={task} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TimelinePanel() {
  const { selectedDate } = useTasks();
  const [currentHour, setCurrentHour] = useState<number | null>(null);
  const isToday = selectedDate === today();

  useEffect(() => {
    if (!isToday) {
      setCurrentHour(null);
      return;
    }

    function updateHour() {
      setCurrentHour(new Date().getHours());
    }

    updateHour();
    const interval = setInterval(updateHour, 60000);
    return () => clearInterval(interval);
  }, [isToday]);

  return (
    <div className="flex flex-col rounded-xl border border-navy-600 bg-navy-800 overflow-hidden">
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
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Timeline
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-3 relative">
        {/* Current time indicator */}
        {isToday && currentHour !== null && currentHour >= 9 && currentHour <= 17 && (
          <div
            className="absolute left-20 right-3 h-0.5 bg-red-500 z-10 pointer-events-none"
            style={{
              top: `${((currentHour - 9) / 9) * 100}%`,
            }}
          >
            <div className="absolute -left-1.5 -top-1 w-3 h-3 rounded-full bg-red-500" />
          </div>
        )}

        <div className="space-y-0">
          {TIMELINE_HOURS.map((hour) => (
            <TimeSlot key={hour} hour={hour} />
          ))}
        </div>
      </div>
    </div>
  );
}
