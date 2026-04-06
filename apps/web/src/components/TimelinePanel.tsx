"use client";

import { useDroppable } from "@dnd-kit/core";
import { useTasks } from "@/hooks/useTasks";
import { TIMELINE_HOURS, today } from "@daily/shared";
import type { Task } from "@daily/shared";
import { TaskCard } from "./TaskCard";
import { useEffect, useState, useCallback, useRef } from "react";

const HOUR_HEIGHT = 64; // pixels per hour

function formatDisplayTime(hour: number) {
  if (hour === 0) return "12 AM";
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return "12 PM";
  return `${hour - 12} PM`;
}

function TimeSlotRow({ hour }: { hour: number }) {
  const timeStr = `${hour.toString().padStart(2, "0")}:00`;

  const { setNodeRef, isOver } = useDroppable({
    id: `time-${timeStr}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex gap-3 transition-colors ${isOver ? "bg-navy-600/40" : ""}`}
      style={{ height: `${HOUR_HEIGHT}px` }}
    >
      {/* Time label */}
      <div className="flex-shrink-0 w-16 pt-1 text-right">
        <span className="text-xs font-medium text-amber-light/60">
          {formatDisplayTime(hour)}
        </span>
      </div>

      {/* Vertical line */}
      <div className="flex-shrink-0 w-px bg-navy-600 relative">
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-navy-600" />
      </div>

      {/* Grid line */}
      <div className="flex-1 border-t border-navy-700/50" />
    </div>
  );
}

function ResizableTaskOverlay({ task }: { task: Task }) {
  const { updateTask } = useTasks();
  const [isResizing, setIsResizing] = useState(false);
  const startYRef = useRef(0);
  const startDurationRef = useRef(0);

  const firstHour = TIMELINE_HOURS[0];
  const taskHour = parseInt(task.time!.split(":")[0], 10);
  const taskMinute = parseInt(task.time!.split(":")[1], 10);
  const durationMinutes = task.duration || 60;

  const topPx = (taskHour - firstHour + taskMinute / 60) * HOUR_HEIGHT;
  const heightPx = Math.max(40, (durationMinutes / 60) * HOUR_HEIGHT);

  const handleResizeStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsResizing(true);
      startYRef.current = "touches" in e ? e.touches[0].clientY : e.clientY;
      startDurationRef.current = durationMinutes;
    },
    [durationMinutes]
  );

  useEffect(() => {
    if (!isResizing) return;

    function onMove(e: MouseEvent | TouchEvent) {
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      const deltaY = clientY - startYRef.current;
      const deltaMinutes = (deltaY / HOUR_HEIGHT) * 60;
      const newDuration = Math.max(15, Math.round((startDurationRef.current + deltaMinutes) / 15) * 15);
      updateTask(task.id, { duration: newDuration });
    }

    function onEnd() {
      setIsResizing(false);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onEnd);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("touchend", onEnd);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onEnd);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    };
  }, [isResizing, task.id, updateTask]);

  return (
    <div
      className="absolute right-0 z-10"
      style={{
        top: `${topPx}px`,
        height: `${heightPx}px`,
        // Left offset: w-16 (64px) + gap-3 (12px) + w-px (1px) + gap-3 (12px) = 89px
        left: "89px",
      }}
    >
      <div className="h-full flex flex-col">
        <div className="flex-1 min-h-0">
          <TaskCard task={task} fillHeight />
        </div>
        {/* Resize handle */}
        <div
          onMouseDown={handleResizeStart}
          onTouchStart={handleResizeStart}
          className={`h-2 cursor-ns-resize flex items-center justify-center group/resize rounded-b-lg -mt-1 ${
            isResizing ? "bg-amber/20" : "hover:bg-amber/10"
          }`}
        >
          <div className="w-8 h-0.5 rounded-full bg-navy-500 group-hover/resize:bg-amber transition-colors" />
        </div>
      </div>
    </div>
  );
}

export function TimelinePanel() {
  const { selectedDate, scheduledTasks } = useTasks();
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

  const totalHeight = TIMELINE_HOURS.length * HOUR_HEIGHT;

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

      <div className="flex-1 overflow-y-auto p-3">
        <div className="relative" style={{ minHeight: `${totalHeight}px` }}>
          {/* Current time indicator */}
          {isToday && currentHour !== null && currentHour >= 9 && currentHour <= 17 && (
            <div
              className="absolute left-20 right-3 h-0.5 bg-red-500 z-20 pointer-events-none"
              style={{
                top: `${(currentHour - TIMELINE_HOURS[0]) * HOUR_HEIGHT}px`,
              }}
            >
              <div className="absolute -left-1.5 -top-1 w-3 h-3 rounded-full bg-red-500" />
            </div>
          )}

          {/* Time slot grid rows */}
          {TIMELINE_HOURS.map((hour) => (
            <TimeSlotRow key={hour} hour={hour} />
          ))}

          {/* Task overlays - positioned absolutely to span correct duration */}
          {scheduledTasks
            .filter((t) => t.time)
            .map((task) => (
              <ResizableTaskOverlay key={task.id} task={task} />
            ))}
        </div>
      </div>
    </div>
  );
}
