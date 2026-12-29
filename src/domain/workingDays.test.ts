import { expect, it } from 'vitest';
import { type Day, isWeekend, plusDays } from './day.ts';
import { type Calendar, isMissing, lastDayToSend, waitFor, workingDaysSince } from './workingDays.ts';

const EURO: Calendar = { id: 'euro', from: 2026, to: 2027, holidays: new Map([['2026-12-25', 'christmas'], ['2027-01-01', 'newYear']]) };
const THERE: Calendar = { id: 'TR', from: 2026, to: 2027, holidays: new Map([['2027-01-01', 'newYear'], ['2026-12-30', 'fair']]) };

function arrival(sent: Day, workingDays: number, calendars = [EURO, THERE]): Day {
  const wait = waitFor(sent, workingDays, calendars);
  if (isMissing(wait)) throw new Error(`no calendar for ${wait.missingYear}`);
  return wait.arrival;
}

it('the case this page was made for: three working days from 22 December are the 28th, not the 25th', () => {
  expect(waitFor('2026-12-22', 3, [EURO, THERE])).toEqual({
    start: '2026-12-22',
    arrival: '2026-12-28',
    days: [
      { day: '2026-12-22', count: 0, weekend: false, closed: [] },
      { day: '2026-12-23', count: 1, weekend: false, closed: [] },
      { day: '2026-12-24', count: 2, weekend: false, closed: [] },
      { day: '2026-12-25', count: null, weekend: false, closed: [{ calendar: 'euro', holiday: 'christmas' }] },
      { day: '2026-12-26', count: null, weekend: true, closed: [] },
      { day: '2026-12-27', count: null, weekend: true, closed: [] },
      { day: '2026-12-28', count: 3, weekend: false, closed: [] },
    ],
  });
});

it('a day counts only if it is open on both sides', () => {
  expect(arrival('2026-12-29', 1)).toBe('2026-12-31');
  expect(arrival('2026-12-29', 1, [EURO])).toBe('2026-12-30');
});

it('a payment sent on a closed day starts on the next open one', () => {
  const wait = waitFor('2026-12-26', 1, [EURO, THERE]);
  expect(wait).toMatchObject({ start: '2026-12-28', arrival: '2026-12-29' });
  expect(arrival('2026-12-26', 0)).toBe('2026-12-28');
});

it('names everything that closes a day', () => {
  const wait = waitFor('2026-12-31', 1, [EURO, THERE]);
  expect(isMissing(wait) ? [] : wait.days[1]?.closed).toEqual([
    { calendar: 'euro', holiday: 'newYear' },
    { calendar: 'TR', holiday: 'newYear' },
  ]);
});

it('does not suppose that a year without calendar has no holidays', () => {
  expect(waitFor('2027-12-31', 1, [EURO])).toEqual({ missingYear: 2028 });
  expect(lastDayToSend('2026-01-01', 2, [EURO])).toEqual({ missingYear: 2025 });
  expect(workingDaysSince('2027-12-30', '2028-01-10', [EURO])).toEqual({ missingYear: 2028 });
  // one calendar that knows the year is not enough
  expect(waitFor('2027-12-31', 1, [{ ...EURO, to: 2028 }, THERE])).toEqual({ missingYear: 2028 });
});

it('the last day to send arrives in time, and the next open one does not, whatever the deadline', () => {
  for (let deadline = '2026-06-01'; deadline < '2027-06-01'; deadline = plusDays(deadline, 1)) {
    for (const workingDays of [0, 1, 3, 5]) {
      const last = lastDayToSend(deadline, workingDays, [EURO, THERE]);
      if (isMissing(last)) throw new Error('no calendar');
      expect(arrival(last, workingDays) <= deadline).toBe(true);
      expect(isWeekend(last)).toBe(false);
      expect(arrival(plusDays(last, 1), workingDays) > deadline).toBe(true);
    }
  }
});

it('counts the working days gone by as the wait does', () => {
  expect(workingDaysSince('2026-12-22', '2026-12-27', [EURO, THERE])).toBe(2);
  expect(workingDaysSince('2026-12-22', '2026-12-28', [EURO, THERE])).toBe(3);
  expect(workingDaysSince('2026-12-26', '2026-12-28', [EURO, THERE])).toBe(0);
  expect(workingDaysSince('2026-12-22', '2026-12-22', [EURO, THERE])).toBe(0);
  expect(workingDaysSince('2026-12-26', '2026-12-26', [EURO, THERE])).toBe(0);
});
