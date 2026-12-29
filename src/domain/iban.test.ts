import { expect, it } from 'vitest';
import { checkIban, looksLikeIban } from './iban.ts';

const TURKISH = 'TR33 0006 1005 1978 6457 8413 26'; // the example of the IBAN registry

it('accepts the examples of the registry, with spaces, hyphens or small letters', () => {
  expect(checkIban(TURKISH)).toEqual({ country: 'TR' });
  expect(checkIban('gb82-west-1234-5698-7654-32')).toEqual({ country: 'GB' });
  expect(checkIban('CH9300762011623852957')).toEqual({ country: 'CH' });
  expect(checkIban('ES91 2100 0418 4502 0005 1332')).toEqual({ country: 'ES' });
});

it('finds any digit that is wrong and any two neighbours that have changed places', () => {
  const iban = TURKISH.replaceAll(' ', '');
  for (let at = 2; at < iban.length; at++) {
    const other = String((Number(iban[at]) + 1) % 10);
    expect(checkIban(iban.slice(0, at) + other + iban.slice(at + 1)), `digit ${at}`).toEqual({ problem: 'checksum' });
    const [one, two] = [iban[at], iban[at + 1]];
    if (two === undefined || one === two) continue;
    expect(checkIban(iban.slice(0, at) + two + one + iban.slice(at + 2)), `swap ${at}`).toEqual({ problem: 'checksum' });
  }
});

it('says what is wrong', () => {
  expect(checkIban(TURKISH.slice(0, -1))).toEqual({ problem: 'length' });
  expect(checkIban('ES91')).toEqual({ problem: 'length' });
  expect(checkIban('0006 1005 1978')).toEqual({ problem: 'characters' });
  expect(checkIban('TR33 0006 1005 1978 6457 8413 2O6!')).toEqual({ problem: 'characters' });
});

it('tells an IBAN from an account number', () => {
  expect([TURKISH, '021000021', 'ab'].map(looksLikeIban)).toEqual([true, false, false]);
});
