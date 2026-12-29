/** A day of the calendar, as `2026-12-22`. Days have no time and no time zone, so none can move them. */
export type Day = string;

const MILLISECONDS = 86_400_000;

function toNumber(day: Day): number {
  return Date.parse(`${day}T00:00:00Z`) / MILLISECONDS;
}

/** True for a day that exists: `2026-02-30` does not. */
export function isDay(text: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(toNumber(text)) && plusDays(text, 0) === text;
}

export function plusDays(day: Day, days: number): Day {
  return new Date((toNumber(day) + days) * MILLISECONDS).toISOString().slice(0, 10);
}

export function isWeekend(day: Day): boolean {
  const weekday = new Date(toNumber(day) * MILLISECONDS).getUTCDay();
  return weekday === 0 || weekday === 6;
}

export function yearOf(day: Day): number {
  return Number(day.slice(0, 4));
}
