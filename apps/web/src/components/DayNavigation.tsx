"use client";

import { useTasks } from "@/hooks/useTasks";
import { today } from "@daily/shared";

export function DayNavigation() {
  const { selectedDate, navigateDay, setSelectedDate } = useTasks();

  const dateObj = new Date(selectedDate + "T00:00:00");
  const formattedDate = dateObj.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const isToday = selectedDate === today();

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-navy-800 border-b border-navy-600">
      <button
        onClick={() => navigateDay("prev")}
        className="p-2 text-amber-light hover:text-amber hover:bg-navy-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
        aria-label="Previous day"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-amber-light">
          {formattedDate}
        </h2>
        {!isToday && (
          <button
            onClick={() => setSelectedDate(today())}
            className="px-3 py-1 text-xs font-medium text-amber bg-navy-700 hover:bg-navy-600 rounded-full border border-navy-600 transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Today
          </button>
        )}
      </div>

      <button
        onClick={() => navigateDay("next")}
        className="p-2 text-amber-light hover:text-amber hover:bg-navy-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber"
        aria-label="Next day"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
    </div>
  );
}
