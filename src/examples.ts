import type { Destination } from './calendars/holidays.ts';
import type { AccountCurrency, Charges } from './domain/advice.ts';
import type { Day } from './domain/day.ts';
import type { Currency } from './domain/money.ts';
import { pacs008 } from './messages/samples.ts';

/** What the form of a transfer not yet sent holds. A day is what the field holds: it may be empty, or not exist. */
export interface BeforeForm {
  readonly country: Destination;
  readonly account: string;
  readonly accountCurrency: AccountCurrency;
  readonly arrives: Currency;
  readonly charges: Charges;
  readonly sendOn: string;
  readonly workingDays: number;
  readonly deadline: string;
}

/** What the form of a transfer already sent holds. Amounts are kept as they are typed. */
export interface AfterForm {
  readonly how: 'copy' | 'paste';
  readonly message: string;
  readonly sent: string;
  readonly sentCurrency: Currency;
  readonly arrives: string;
  readonly arrivesCurrency: Currency;
  readonly accountCurrency: AccountCurrency;
  readonly country: Destination;
  readonly sentOn: string;
  readonly today: string;
  readonly workingDays: number;
}

export interface Case {
  /** Whether it started as one of the examples, however much it has been changed since. */
  readonly invented: boolean;
  readonly before: BeforeForm;
  readonly after: AfterForm;
}

export type ExampleName = 'istanbul' | 'right' | 'charges';

/** Invented, with the example accounts of the IBAN registry. The first is the real story this page was made for, with other amounts. */
export const EXAMPLES: Readonly<Record<ExampleName, Case>> = {
  istanbul: {
    invented: true,
    before: { country: 'TR', account: 'TR33 0006 1005 1978 6457 8413 26', accountCurrency: 'EUR', arrives: 'TRY', charges: 'SHA', sendOn: '2026-12-22', workingDays: 3, deadline: '2026-12-28' },
    after: {
      how: 'copy', message: pacs008(), sent: '8500', sentCurrency: 'EUR', arrives: '416500', arrivesCurrency: 'TRY', accountCurrency: 'EUR', country: 'TR',
      sentOn: '2026-12-22', today: '2026-12-27', workingDays: 3,
    },
  },
  right: {
    invented: true,
    before: { country: 'CH', account: 'CH93 0076 2011 6238 5295 7', accountCurrency: 'CHF', arrives: 'CHF', charges: 'OUR', sendOn: '2027-02-01', workingDays: 2, deadline: '2027-02-12' },
    after: {
      how: 'copy', message: '', sent: '1200', sentCurrency: 'CHF', arrives: '1200', arrivesCurrency: 'CHF', accountCurrency: 'CHF', country: 'CH',
      sentOn: '2027-02-01', today: '2027-02-02', workingDays: 2,
    },
  },
  charges: {
    invented: true,
    before: { country: 'US', account: '000123456789', accountCurrency: 'USD', arrives: 'USD', charges: 'BEN', sendOn: '2026-11-24', workingDays: 2, deadline: '2026-11-27' },
    after: {
      how: 'copy', message: '', sent: '1000', sentCurrency: 'USD', arrives: '962.50', arrivesCurrency: 'USD', accountCurrency: 'USD', country: 'US',
      sentOn: '2026-11-24', today: '2026-11-30', workingDays: 2,
    },
  },
};

/** Nothing about the person is supposed: not even the day they sent it. Banks usually say three days. */
export function blankCase(today: Day): Case {
  return {
    invented: false,
    before: { country: 'TR', account: '', accountCurrency: 'unknown', arrives: 'EUR', charges: 'SHA', sendOn: today, workingDays: 3, deadline: '' },
    after: {
      how: 'copy', message: '', sent: '', sentCurrency: 'EUR', arrives: '', arrivesCurrency: 'EUR', accountCurrency: 'unknown', country: 'TR',
      sentOn: '', today, workingDays: 3,
    },
  };
}

/** Today where the person is, which is not always today in Greenwich. */
export function localToday(now = new Date()): Day {
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}
