import { expect, it } from 'vitest';
import { isCurrency, parseCents } from './money.ts';

it('reads an amount as people write it in Spain, in Britain and on paper', () => {
  for (const text of ['1234,5', '1.234,50', '1,234.50', '1 234,50', ' 1234.5 ', "1'234.50"]) expect(parseCents(text), text).toBe(123_450);
  expect(parseCents('1.234')).toBe(123_400);
  expect(parseCents('1,234')).toBe(123_400);
  expect(parseCents('1.234.567')).toBe(123_456_700);
  expect(parseCents('0,07')).toBe(7);
});

it('refuses what could be read in two ways, or in none', () => {
  for (const text of ['', '0', '0,00', '-5', '1,2,3', '1.23.456', '1.234.50', '1,234,5', '12.34,567', '1e3', 'mil', '12 €', '0.500', '0,125', '012.345', '9'.repeat(16)]) expect(parseCents(text), text).toBeNull();
});

it('knows only the currencies it has a calendar for', () => {
  expect(['EUR', 'TRY', 'eur', 'JPY', ''].map(isCurrency)).toEqual([true, true, false, false, false]);
});
