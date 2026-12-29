import { expect, it } from 'vitest';
import { checkPlan, checkSent, type Finding, type Plan, type Sent } from './advice.ts';
import type { Calendar } from './workingDays.ts';

const CALENDARS: readonly Calendar[] = [{ id: 'euro', from: 2026, to: 2027, holidays: new Map([['2026-12-25', 'christmas'], ['2027-01-01', 'newYear']]) }];
const TURKISH = 'TR330006100519786457841326';

/** The plan of the person in Istanbul, as it should have been. */
const PLAN: Plan = {
  country: 'TR', account: TURKISH, accountCurrency: 'EUR', arrives: 'EUR', charges: 'OUR',
  sendOn: '2026-12-14', workingDays: 3, deadline: '2026-12-28', calendars: CALENDARS,
};
const SENT: Sent = {
  sent: { currency: 'EUR', cents: 850_000 }, arrives: { currency: 'EUR', cents: 850_000 }, accountCurrency: 'EUR', statedCurrency: null, message: null,
  country: 'TR', sentOn: '2026-12-22', today: '2026-12-24', workingDays: 3, calendars: CALENDARS,
};

const kinds = (findings: readonly Finding[]) => findings.map(({ kind, level }) => `${level} ${kind}`);

it('has nothing against a good plan', () => {
  expect(kinds(checkPlan(PLAN))).toEqual(['fine currency-matches', 'fine account-right', 'fine arrives-in-time', 'fine charges']);
});

it('stops the plan that went wrong: lira to an account in euros, with no day to spare', () => {
  const findings = checkPlan({ ...PLAN, arrives: 'TRY', sendOn: '2026-12-22' });
  expect(kinds(findings)).toEqual(['stop currency-mismatch', 'watch arrives-just', 'fine account-right', 'fine charges']);
  expect(findings[0]).toMatchObject({ arrives: 'TRY', account: 'EUR' });
});

it('asks for the currency of the account when nobody knows it: the IBAN does not say it', () => {
  expect(kinds(checkPlan({ ...PLAN, accountCurrency: 'unknown' }))).toContain('watch currency-unknown');
});

it('says when it would be late and until when there was time', () => {
  expect(checkPlan({ ...PLAN, sendOn: '2026-12-23' })[0]).toEqual({ kind: 'arrives-late', level: 'stop', arrival: '2026-12-29', lastDay: '2026-12-22' });
});

it('says nothing about time without a deadline, and admits that it has no calendar', () => {
  expect(kinds(checkPlan({ ...PLAN, deadline: null })).join()).not.toContain('arrives');
  expect(checkPlan({ ...PLAN, sendOn: '2027-12-31', deadline: null })).toContainEqual({ kind: 'no-calendar', level: 'watch', year: 2028 });
});

it('checks the account against the country', () => {
  expect(checkPlan({ ...PLAN, account: 'GB82WEST12345698765432' })[0]).toEqual({ kind: 'account-elsewhere', level: 'stop', country: 'GB' });
  expect(checkPlan({ ...PLAN, account: TURKISH.replace(/6$/, '7') })[0]).toMatchObject({ kind: 'account-wrong', problem: 'checksum' });
  expect(kinds(checkPlan({ ...PLAN, account: '12345678' }))).toContain('watch account-not-iban');
  expect(kinds(checkPlan({ ...PLAN, account: ' ' })).join()).not.toContain('account');
  expect(kinds(checkPlan({ ...PLAN, country: 'US', account: '021000021' })).join()).not.toContain('account');
});

it.each(['SHA', 'BEN'] as const)('warns that with %s less money can arrive', (charges) => {
  expect(checkPlan({ ...PLAN, charges })).toContainEqual({ kind: 'charges', level: 'watch', charges });
});

it('finds the mistake in the four figures of a receipt', () => {
  const findings = checkSent({ ...SENT, arrives: { currency: 'TRY', cents: 41_650_000 } });
  expect(kinds(findings)).toEqual(['stop currency-mismatch', 'watch converted', 'fine waiting']);
});

const delay = (today: string) => kinds(checkSent({ ...SENT, today })).filter((kind) => /waiting|due|calendar|after/.test(kind));

it('counts working days before worrying', () => {
  expect(delay('2026-12-27')).toEqual(['fine waiting']);
  expect(delay('2026-12-28')).toEqual(['watch due']);
  expect(delay('2026-12-29')).toEqual(['stop overdue']);
});

it('is late the day after, even if it is a weekend and no working day has gone by', () => {
  const findings = checkSent({ ...SENT, sentOn: '2026-11-30', workingDays: 4, today: '2026-12-05' });
  expect(findings[0]).toEqual({ kind: 'overdue', level: 'stop', arrival: '2026-12-04' });
});

it('knows that it is late although it has no calendar for today', () => {
  expect(checkSent({ ...SENT, sentOn: '2027-12-01', today: '2028-01-03' })[0]).toMatchObject({ kind: 'overdue', arrival: '2027-12-06' });
  expect(kinds(checkSent({ ...SENT, sentOn: '2027-12-30', today: '2028-01-03' }))).toContain('watch no-calendar');
});

it('does not calm anybody whose dates cannot be right', () => {
  const findings = kinds(checkSent({ ...SENT, sentOn: '2027-12-22', today: '2027-01-10' }));
  expect(findings).toContain('stop sent-after-today');
  expect(findings.join()).not.toContain('waiting');
});

it('believes the message about the account when the person does not know, and says so when they disagree', () => {
  expect(kinds(checkSent({ ...SENT, accountCurrency: 'unknown', statedCurrency: 'TRY' }))[0]).toBe('stop currency-mismatch');
  const disputed = checkSent({ ...SENT, statedCurrency: 'TRY' });
  expect(disputed).toContainEqual({ kind: 'account-currency-disputed', level: 'watch', yours: 'EUR', message: 'TRY' });
  expect(kinds(disputed)).toContain('fine currency-matches');
  expect(kinds(checkSent({ ...SENT, statedCurrency: 'EUR' })).join()).not.toContain('disputed');
});

it('sees money taken off on the way', () => {
  expect(kinds(checkSent({ ...SENT, arrives: { currency: 'EUR', cents: 847_500 } }))).toContain('watch deducted');
  expect(kinds(checkSent(SENT))).not.toContain('watch deducted');
});

it('asks for the tracking number when the message has none', () => {
  const message = { charges: 'SHA', uetr: null, account: TURKISH } as const;
  expect(kinds(checkSent({ ...SENT, message }))).toEqual(['watch charges', 'watch no-tracking', 'fine currency-matches', 'fine waiting', 'fine account-right']);
  const uetr = 'eb6305c9-1f7f-49de-aed0-16487c27b42d';
  expect(checkSent({ ...SENT, message: { ...message, uetr } })).toContainEqual({ kind: 'tracking', level: 'fine', uetr });
});
