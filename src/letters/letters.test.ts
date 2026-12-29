import { expect, it } from 'vitest';
import { LANGUAGES_FOR, type LetterFacts, letterToBank, letterToPayee, questionToPayee } from './letters.ts';

const UETR = 'eb6305c9-1f7f-49de-aed0-16487c27b42d';
const FACTS: LetterFacts = { sent: { currency: 'EUR', cents: 850_000 }, arrives: { currency: 'TRY', cents: 41_650_000 }, accountCurrency: 'EUR', sentOn: '2026-12-22', uetr: UETR };
const RIGHT: LetterFacts = { ...FACTS, arrives: FACTS.sent };

const letters = (facts: LetterFacts) => [
  ...LANGUAGES_FOR.bank.map((language) => letterToBank(facts, language)),
  ...LANGUAGES_FOR.payee.map((language) => letterToPayee(facts, language)),
];

it('every letter carries the amounts, the currency of the account and the tracking number', () => {
  for (const text of letters(FACTS)) for (const fact of [/8[.,]?500[.,]00 EUR/, /416[.,]500[.,]00 TRY/, UETR]) expect(text).toMatch(fact);
});

it('writes the date and the amounts as each language does', () => {
  expect(letterToBank(FACTS, 'es')).toContain('El 22 de diciembre de 2026 ordené una transferencia internacional de 8.500,00 EUR');
  expect(letterToBank(FACTS, 'en')).toContain('On 22 December 2026 I ordered an international transfer of 8,500.00 EUR');
  expect(letterToPayee(FACTS, 'tr')).toContain('22 Aralık 2026 tarihinde size 8.500,00 EUR');
});

it('does not call it «havale» in Turkish, which people take for a transfer inside one bank', () => {
  for (const text of [letterToPayee(FACTS, 'tr'), questionToPayee('TR', 'EUR', 'tr')]) {
    expect(text).toContain('para transferi');
    expect(text).not.toMatch(/havale/i);
  }
});

it('does not speak of a currency problem when there is none, or when nobody knows', () => {
  for (const facts of [RIGHT, { ...FACTS, accountCurrency: 'unknown' as const }]) {
    expect(letterToBank(facts, 'es')).not.toContain('no coincide');
    expect(letterToBank(facts, 'en')).not.toContain('does not match');
    expect(letterToPayee(facts, 'tr')).not.toContain('Hesabınızın');
  }
  for (const text of letters(RIGHT)) expect(text).not.toContain('TRY');
});

it('asks the bank for the tracking number only when it is not known', () => {
  expect(letterToBank(FACTS, 'es')).not.toContain('con su número de seguimiento');
  expect(letterToBank({ ...FACTS, uetr: null }, 'es')).toContain('con su número de seguimiento UETR');
  for (const text of letters({ ...FACTS, uetr: null })) expect(text).not.toMatch(/null|undefined|false/);
});

it('asks for the routing number in the United States and for the IBAN elsewhere', () => {
  for (const language of LANGUAGES_FOR.payee) {
    expect(questionToPayee('US', 'USD', language)).toContain('routing number');
    expect(questionToPayee('TR', 'EUR', language)).toMatch(/IBAN/);
    expect(questionToPayee('TR', 'EUR', language)).toContain('EUR');
  }
});
