import { expect, it } from 'vitest';
import { isDay, isWeekend, plusDays } from './day.ts';

it('knows which days exist', () => {
  expect(['2026-12-22', '2028-02-29'].map(isDay)).toEqual([true, true]);
  expect(['2026-02-29', '2026-13-01', '22/12/2026', '', '2026-1-1'].map(isDay)).toEqual([false, false, false, false, false]);
});

it('adds days over the end of a month, a year and the change of the clocks', () => {
  expect(plusDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(plusDays('2026-03-28', 2)).toBe('2026-03-30');
  expect(plusDays('2027-01-01', -1)).toBe('2026-12-31');
});

it('tells the weekend', () => {
  expect(['2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28'].map(isWeekend)).toEqual([false, true, true, false]);
});
