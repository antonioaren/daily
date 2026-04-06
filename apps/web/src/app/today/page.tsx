"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DndContext, DragEndEvent, MouseSensor, TouchSensor, useSensor, useSensors, pointerWithin, rectIntersection, type CollisionDetection } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useAuth } from "@/hooks/useAuth";
import { useTasks } from "@/hooks/useTasks";
import { DayNavigation } from "@/components/DayNavigation";
import { ImportantPanel } from "@/components/ImportantPanel";
import { InboxPanel } from "@/components/InboxPanel";
import { TimelinePanel } from "@/components/TimelinePanel";

const customCollisionDetection: CollisionDetection = (args) => {
  // First try pointerWithin — works best for cross-panel drops
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) return pointerCollisions;
  // Fallback to rectIntersection for edge cases
  return rectIntersection(args);
};

export default function TodayPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { fetchTasks, updateTask, reorderTasks, selectedDate, inboxTasks } = useTasks();

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: { distance: 8 },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 200, tolerance: 5 },
  });
  const sensors = useSensors(mouseSensor, touchSensor);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
    }
  }, [isAuthenticated, selectedDate, fetchTasks]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const dropId = over.id as string;

    // Check if this is a reorder within the inbox
    const activeTask = active.data.current?.task;
    const inboxIds = inboxTasks.map((t) => t.id);
    const isActiveInbox = inboxIds.includes(taskId);
    const isOverInbox = inboxIds.includes(dropId);

    if (isActiveInbox && isOverInbox && taskId !== dropId) {
      // Reorder within inbox
      const oldIndex = inboxIds.indexOf(taskId);
      const newIndex = inboxIds.indexOf(dropId);
      const newOrder = arrayMove(inboxIds, oldIndex, newIndex);
      reorderTasks(newOrder);
      return;
    }

    if (dropId === "inbox") {
      // Drop to inbox: clear time and unmark important
      updateTask(taskId, { time: null, isImportant: false });
    } else if (dropId === "important") {
      // Drop to important: mark as important, clear time
      updateTask(taskId, { isImportant: true, time: null });
    } else if (dropId.startsWith("time-")) {
      // Drop to a time slot: set the time
      const time = dropId.replace("time-", "");
      updateTask(taskId, { time });
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-57px)]">
        <p className="text-amber-light">Redirecting...</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={customCollisionDetection} onDragEnd={handleDragEnd}>
      <div className="flex flex-col h-[calc(100vh-57px)]">
        <DayNavigation />

        <div className="flex-1 flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
          {/* Left panel: Important + Inbox */}
          <div className="w-full lg:w-[35%] flex flex-col gap-4 overflow-y-auto">
            <ImportantPanel />
            <InboxPanel />
          </div>

          {/* Right panel: Timeline */}
          <div className="w-full lg:w-[65%] flex flex-col overflow-hidden">
            <TimelinePanel />
          </div>
        </div>
      </div>
    </DndContext>
  );
}
