/** Format a Date to YYYY-MM-DD string (local timezone) */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Get today's date as YYYY-MM-DD */
export function today(): string {
  return formatDate(new Date());
}

/** Get tomorrow's date as YYYY-MM-DD */
export function tomorrow(fromDate?: string): string {
  const date = fromDate ? new Date(fromDate + "T00:00:00") : new Date();
  date.setDate(date.getDate() + 1);
  return formatDate(date);
}

/** Get day of week (0=Sun, 6=Sat) from YYYY-MM-DD */
export function getDayOfWeek(dateStr: string): number {
  return new Date(dateStr + "T00:00:00").getDay();
}

/** Duration options in minutes (15 to 480, step 15) */
export const DURATION_OPTIONS = Array.from({ length: 32 }, (_, i) => (i + 1) * 15);

/** Format minutes to human readable (e.g., 90 → "1h 30min") */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

/** Timeline hours (9 to 17) */
export const TIMELINE_HOURS = Array.from({ length: 9 }, (_, i) => i + 9);
