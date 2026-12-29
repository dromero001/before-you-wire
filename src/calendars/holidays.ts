import type { Day } from '../domain/day.ts';
import type { Currency } from '../domain/money.ts';
import type { Calendar } from '../domain/workingDays.ts';

/** Where the money can go. It always leaves from the euro area. */
export const DESTINATIONS = ['TR', 'GB', 'CH', 'US'] as const;
export type Destination = (typeof DESTINATIONS)[number];
export type CalendarId = 'euro' | Destination;

/** The names are the keys of the texts, so that no holiday can be left without a translation. */
export type Holiday =
  | 'newYear' | 'berchtold' | 'goodFriday' | 'easterMonday' | 'labour' | 'ascension' | 'whitMonday' | 'christmas' | 'saintStephen'
  | 'earlyMay' | 'springBank' | 'summerBank' | 'boxingDay'
  | 'martinLutherKing' | 'washington' | 'memorial' | 'juneteenth' | 'independence' | 'labourUs' | 'columbus' | 'veterans' | 'thanksgiving'
  | 'ramadanEve' | 'ramadan' | 'sovereignty' | 'youth' | 'sacrificeEve' | 'sacrifice' | 'democracy' | 'victory' | 'republicEve' | 'republic';

const FROM = 2026;

function calendar(id: CalendarId, to: number, holidays: Readonly<Record<Day, Holiday>>): Calendar & { readonly id: CalendarId } {
  return { id, from: FROM, to, holidays: new Map(Object.entries(holidays)) };
}

/**
 * Holidays that fall on a weekend are left out when nobody moves them to a working day. Half days are listed as closed: a payment that
 * arrives that afternoon waits for the next day, and a deadline is no place for optimism.
 */
export const CALENDARS: Readonly<Record<CalendarId, Calendar>> = {
  // European Central Bank: the closing days of T2, the system that settles euros. https://www.ecb.europa.eu/ecb/contacts/working-hours/
  euro: calendar('euro', 2028, {
    '2026-01-01': 'newYear', '2026-04-03': 'goodFriday', '2026-04-06': 'easterMonday', '2026-05-01': 'labour', '2026-12-25': 'christmas',
    '2027-01-01': 'newYear', '2027-03-26': 'goodFriday', '2027-03-29': 'easterMonday',
    '2028-04-14': 'goodFriday', '2028-04-17': 'easterMonday', '2028-05-01': 'labour', '2028-12-25': 'christmas', '2028-12-26': 'saintStephen',
  }),
  // Diyanet, the presidency of religious affairs, publishes the official holidays of Law 2429 for each year.
  // https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=158 (2026), 159 (2027) and 193 (2028)
  TR: calendar('TR', 2028, {
    '2026-01-01': 'newYear', '2026-03-19': 'ramadanEve', '2026-03-20': 'ramadan', '2026-04-23': 'sovereignty', '2026-05-01': 'labour',
    '2026-05-19': 'youth', '2026-05-26': 'sacrificeEve', '2026-05-27': 'sacrifice', '2026-05-28': 'sacrifice', '2026-05-29': 'sacrifice',
    '2026-07-15': 'democracy', '2026-10-28': 'republicEve', '2026-10-29': 'republic',
    '2027-01-01': 'newYear', '2027-03-08': 'ramadanEve', '2027-03-09': 'ramadan', '2027-03-10': 'ramadan', '2027-03-11': 'ramadan',
    '2027-04-23': 'sovereignty', '2027-05-17': 'sacrifice', '2027-05-18': 'sacrifice', '2027-05-19': 'sacrifice', '2027-07-15': 'democracy',
    '2027-08-30': 'victory', '2027-10-28': 'republicEve', '2027-10-29': 'republic',
    '2028-02-25': 'ramadanEve', '2028-02-28': 'ramadan', '2028-05-01': 'labour', '2028-05-04': 'sacrificeEve', '2028-05-05': 'sacrifice',
    '2028-05-08': 'sacrifice', '2028-05-19': 'youth', '2028-08-30': 'victory',
  }),
  // GOV.UK, bank holidays in England and Wales. https://www.gov.uk/bank-holidays
  GB: calendar('GB', 2028, {
    '2026-01-01': 'newYear', '2026-04-03': 'goodFriday', '2026-04-06': 'easterMonday', '2026-05-04': 'earlyMay', '2026-05-25': 'springBank',
    '2026-08-31': 'summerBank', '2026-12-25': 'christmas', '2026-12-28': 'boxingDay',
    '2027-01-01': 'newYear', '2027-03-26': 'goodFriday', '2027-03-29': 'easterMonday', '2027-05-03': 'earlyMay', '2027-05-31': 'springBank',
    '2027-08-30': 'summerBank', '2027-12-27': 'christmas', '2027-12-28': 'boxingDay',
    '2028-01-03': 'newYear', '2028-04-14': 'goodFriday', '2028-04-17': 'easterMonday', '2028-05-01': 'earlyMay', '2028-05-29': 'springBank',
    '2028-08-28': 'summerBank', '2028-12-25': 'christmas', '2028-12-26': 'boxingDay',
  }),
  // 2027: SIX, days without clearing in SIC, the system that settles Swiss francs. 2026: a calendar that cites it, https://feiertagskalender.ch/banktage.php
  // SIX has not published 2028 yet.
  // https://www.six-group.com/dam/download/banking-services/interbank-clearing/en/payment_services/sic/banking-holidays.pdf
  CH: calendar('CH', 2027, {
    '2026-01-01': 'newYear', '2026-01-02': 'berchtold', '2026-04-03': 'goodFriday', '2026-04-06': 'easterMonday', '2026-05-01': 'labour',
    '2026-05-14': 'ascension', '2026-05-25': 'whitMonday', '2026-12-25': 'christmas',
    '2027-01-01': 'newYear', '2027-03-26': 'goodFriday', '2027-03-29': 'easterMonday', '2027-05-06': 'ascension', '2027-05-17': 'whitMonday',
  }),
  // Federal Reserve Banks. A holiday on a Saturday is not moved; one on a Sunday goes to Monday. https://www.federalreserve.gov/aboutthefed/k8.htm
  US: calendar('US', 2028, {
    '2026-01-01': 'newYear', '2026-01-19': 'martinLutherKing', '2026-02-16': 'washington', '2026-05-25': 'memorial', '2026-06-19': 'juneteenth',
    '2026-09-07': 'labourUs', '2026-10-12': 'columbus', '2026-11-11': 'veterans', '2026-11-26': 'thanksgiving', '2026-12-25': 'christmas',
    '2027-01-01': 'newYear', '2027-01-18': 'martinLutherKing', '2027-02-15': 'washington', '2027-05-31': 'memorial', '2027-07-05': 'independence',
    '2027-09-06': 'labourUs', '2027-10-11': 'columbus', '2027-11-11': 'veterans', '2027-11-25': 'thanksgiving',
    '2028-01-17': 'martinLutherKing', '2028-02-21': 'washington', '2028-05-29': 'memorial', '2028-06-19': 'juneteenth', '2028-07-04': 'independence',
    '2028-09-04': 'labourUs', '2028-10-09': 'columbus', '2028-11-23': 'thanksgiving', '2028-12-25': 'christmas',
  }),
};

const SETTLED_BY: Readonly<Record<Currency, CalendarId>> = { EUR: 'euro', TRY: 'TR', GBP: 'GB', CHF: 'CH', USD: 'US' };

/** Everything that has to be open: the banks it leaves from, the ones it goes to and the system of the currency it travels in. */
export function calendarsFor(destination: Destination, currency: Currency): readonly Calendar[] {
  return [...new Set<CalendarId>(['euro', destination, SETTLED_BY[currency]])].map((id) => CALENDARS[id]);
}
