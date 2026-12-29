import { expect, it } from 'vitest';
import { isDay, isWeekend } from '../domain/day.ts';
import { waitFor } from '../domain/workingDays.ts';
import { CALENDARS, calendarsFor } from './holidays.ts';

/** Easter Sunday, with the anonymous Gregorian algorithm: a second source for the movable days. */
function easter(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1));
}

function around(year: number, days: number): string {
  const day = easter(year);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

it.each(Object.values(CALENDARS))('$id lists days that exist, are not weekends and belong to its years', ({ holidays, from, to }) => {
  for (const day of holidays.keys()) {
    expect(isDay(day), day).toBe(true);
    expect(isWeekend(day), day).toBe(false);
    expect(Number(day.slice(0, 4)) >= from && Number(day.slice(0, 4)) <= to, day).toBe(true);
  }
});

it.each([2026, 2027, 2028])('the days that depend on Easter agree with its date in %i', (year) => {
  for (const id of ['euro', 'GB', 'CH'] as const) {
    if (year > CALENDARS[id].to) continue;
    expect(CALENDARS[id].holidays.get(around(year, -2))).toBe('goodFriday');
    expect(CALENDARS[id].holidays.get(around(year, 1))).toBe('easterMonday');
  }
  if (year > CALENDARS.CH.to) return;
  expect(CALENDARS.CH.holidays.get(around(year, 39))).toBe('ascension');
  expect(CALENDARS.CH.holidays.get(around(year, 50))).toBe('whitMonday');
});

/** The day of the month of the nth Monday (or another weekday), or of the last one with `nth` 0. */
function nth(year: number, month: number, weekday: number, which: number): string {
  const day = new Date(Date.UTC(year, which === 0 ? month : month - 1, 1));
  const ahead = (weekday - day.getUTCDay() + 7) % 7;
  day.setUTCDate(1 + ahead + (which === 0 ? -7 : (which - 1) * 7));
  return day.toISOString().slice(0, 10);
}

it.each([2026, 2027, 2028])('the days that fall on the nth weekday agree with their rule in %i', (year) => {
  const american = [[1, 1, 3, 'martinLutherKing'], [2, 1, 3, 'washington'], [5, 1, 0, 'memorial'], [9, 1, 1, 'labourUs'], [10, 1, 2, 'columbus'], [11, 4, 4, 'thanksgiving']] as const;
  for (const [month, weekday, which, name] of american) expect(CALENDARS.US.holidays.get(nth(year, month, weekday, which)), name).toBe(name);
  const british = [[5, 1, 1, 'earlyMay'], [5, 1, 0, 'springBank'], [8, 1, 0, 'summerBank']] as const;
  for (const [month, weekday, which, name] of british) expect(CALENDARS.GB.holidays.get(nth(year, month, weekday, which)), name).toBe(name);
});

/** The day a feast of the Islamic calendar falls on, by the tables of the browser: at most a day away from the official one. */
it.each([2026, 2027, 2028])('the Turkish feasts of %i are where the Islamic calendar puts them, give or take a day', (year) => {
  const islamic = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
  for (const [day, name] of CALENDARS.TR.holidays) {
    if (!day.startsWith(String(year)) || !/^(ramadan|sacrifice)/.test(name)) continue;
    const parts = Object.fromEntries(islamic.formatToParts(new Date(`${day}T12:00:00Z`)).map(({ type, value }) => [type, Number(value)]));
    const [month, first, last] = name.startsWith('ramadan') ? [10, 0, 3] : [12, 9, 13]; // 1-3 Shawwal and 10-13 Dhu al-Hijjah, with the eves
    const position = parts['month'] === month ? (parts['day'] ?? 0) : (parts['day'] ?? 0) - 30;
    expect(position >= first - 1 && position <= last + 1, `${day} is ${parts['day']}/${parts['month']}`).toBe(true);
  }
});

it('knows 2028 except for Switzerland, whose list has not been published', () => {
  expect(waitFor('2028-02-24', 1, calendarsFor('TR', 'EUR'))).toMatchObject({ arrival: '2028-02-29' });
  expect(waitFor('2027-12-30', 2, calendarsFor('CH', 'CHF'))).toEqual({ missingYear: 2028 });
});

it('asks for each calendar once', () => {
  expect(calendarsFor('TR', 'TRY').map(({ id }) => id)).toEqual(['euro', 'TR']);
  expect(calendarsFor('TR', 'EUR').map(({ id }) => id)).toEqual(['euro', 'TR']);
  expect(calendarsFor('TR', 'USD').map(({ id }) => id)).toEqual(['euro', 'TR', 'US']);
});

it('Christmas is a working day in Turkey, but no euro moves', () => {
  expect(CALENDARS.TR.holidays.has('2026-12-25')).toBe(false);
  expect(waitFor('2026-12-24', 1, calendarsFor('TR', 'EUR'))).toMatchObject({ arrival: '2026-12-28' });
});
