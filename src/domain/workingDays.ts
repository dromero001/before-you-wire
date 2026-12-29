import { type Day, isWeekend, plusDays, yearOf } from './day.ts';

/** The days on which banks, or the system that settles a currency, are closed. Weekends are not listed. */
export interface Calendar {
  readonly id: string;
  readonly holidays: ReadonlyMap<Day, string>;
  /** The years it knows. Outside them it cannot say that a day is open. */
  readonly from: number;
  readonly to: number;
}

export interface Closed {
  readonly calendar: string;
  readonly holiday: string;
}

/** One day of the wait: open, with its number, or closed, with everything that closes it. */
export interface WaitingDay {
  readonly day: Day;
  readonly count: number | null;
  readonly weekend: boolean;
  readonly closed: readonly Closed[];
}

export interface Wait {
  /** The day the bank starts to work on it: the day it was sent, or the next open one. */
  readonly start: Day;
  readonly arrival: Day;
  /** From the day it is sent to the day it arrives, both included. */
  readonly days: readonly WaitingDay[];
}

/** There is no calendar for that year, so nothing can be promised. */
export interface NoCalendar {
  readonly missingYear: number;
}

export function isMissing(result: unknown): result is NoCalendar {
  return typeof result === 'object' && result !== null && 'missingYear' in result;
}

function closedOn(day: Day, calendars: readonly Calendar[]): readonly Closed[] {
  return calendars.flatMap(({ id, holidays }) => {
    const holiday = holidays.get(day);
    return holiday === undefined ? [] : [{ calendar: id, holiday }];
  });
}

function known(day: Day, calendars: readonly Calendar[]): boolean {
  const year = yearOf(day);
  return calendars.every(({ from, to }) => year >= from && year <= to);
}

function isOpen(day: Day, calendars: readonly Calendar[]): boolean {
  return !isWeekend(day) && closedOn(day, calendars).length === 0;
}

/**
 * When a payment sent on `sent` arrives, if the bank needs `workingDays`. A day counts only if every calendar is open on it. The day
 * it is sent does not count, and one sent on a closed day starts on the next open one.
 */
export function waitFor(sent: Day, workingDays: number, calendars: readonly Calendar[]): Wait | NoCalendar {
  const days: WaitingDay[] = [];
  let start: Day | null = null;
  let count = 0;
  for (let day = sent; ; day = plusDays(day, 1)) {
    if (!known(day, calendars)) return { missingYear: yearOf(day) };
    const open = isOpen(day, calendars);
    if (open && start === null) start = day;
    else if (open) count++;
    days.push({ day, count: open ? count : null, weekend: isWeekend(day), closed: closedOn(day, calendars) });
    if (start !== null && open && count === workingDays) return { start, arrival: day, days };
  }
}

/** The last day on which it can be sent and still arrive by `deadline`. */
export function lastDayToSend(deadline: Day, workingDays: number, calendars: readonly Calendar[]): Day | NoCalendar {
  let left = workingDays;
  for (let day = deadline; ; day = plusDays(day, -1)) {
    if (!known(day, calendars)) return { missingYear: yearOf(day) };
    if (!isOpen(day, calendars)) continue;
    if (left === 0) return day;
    left--;
  }
}

/** How many working days have gone by since it was sent, up to `today`, which counts. */
export function workingDaysSince(sent: Day, today: Day, calendars: readonly Calendar[]): number | NoCalendar {
  let count = -1; // the first open day is the start, not a day of waiting
  for (let day = sent; day <= today; day = plusDays(day, 1)) {
    if (!known(day, calendars)) return { missingYear: yearOf(day) };
    if (isOpen(day, calendars)) count++;
  }
  return Math.max(0, count);
}
