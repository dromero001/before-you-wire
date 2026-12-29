import type { Day } from './day.ts';
import { checkIban, type IbanProblem, looksLikeIban } from './iban.ts';
import type { Currency, Money } from './money.ts';
import { type Calendar, isMissing, lastDayToSend, waitFor } from './workingDays.ts';

/** Who pays the banks on the way: the payer all of them, each side its own, or the payee all of them. */
export type Charges = 'OUR' | 'SHA' | 'BEN';

/** `stop`: do not go on without solving it. `watch`: ask or keep an eye on it. `fine`: checked and right. */
export type Level = 'stop' | 'watch' | 'fine';

export type AccountCurrency = Currency | 'unknown';

export type Finding =
  | { readonly kind: 'currency-mismatch'; readonly level: 'stop'; readonly arrives: Currency; readonly account: string }
  | { readonly kind: 'currency-unknown'; readonly level: 'watch'; readonly arrives: Currency }
  | { readonly kind: 'currency-matches'; readonly level: 'fine'; readonly currency: Currency }
  | { readonly kind: 'account-currency-disputed'; readonly level: 'watch'; readonly yours: Currency; readonly message: string }
  | { readonly kind: 'account-wrong'; readonly level: 'stop'; readonly problem: IbanProblem }
  | { readonly kind: 'account-elsewhere'; readonly level: 'stop'; readonly country: string }
  | { readonly kind: 'account-not-iban'; readonly level: 'watch' }
  | { readonly kind: 'account-right'; readonly level: 'fine' }
  | { readonly kind: 'charges'; readonly level: 'watch' | 'fine'; readonly charges: Charges }
  | { readonly kind: 'arrives-late'; readonly level: 'stop'; readonly arrival: Day; readonly lastDay: Day | null }
  | { readonly kind: 'arrives-just'; readonly level: 'watch'; readonly arrival: Day }
  | { readonly kind: 'arrives-in-time'; readonly level: 'fine'; readonly arrival: Day; readonly lastDay: Day | null }
  | { readonly kind: 'no-calendar'; readonly level: 'watch'; readonly year: number }
  | { readonly kind: 'converted'; readonly level: 'watch'; readonly sent: Money; readonly arrives: Money }
  | { readonly kind: 'deducted'; readonly level: 'watch'; readonly sent: Money; readonly arrives: Money }
  | { readonly kind: 'waiting'; readonly level: 'fine'; readonly passed: number; readonly of: number }
  | { readonly kind: 'due'; readonly level: 'watch'; readonly of: number }
  | { readonly kind: 'overdue'; readonly level: 'stop'; readonly arrival: Day }
  | { readonly kind: 'sent-after-today'; readonly level: 'stop' }
  | { readonly kind: 'no-tracking'; readonly level: 'watch' }
  | { readonly kind: 'tracking'; readonly level: 'fine'; readonly uetr: string };

const ORDER: Readonly<Record<Level, number>> = { stop: 0, watch: 1, fine: 2 };

function worstFirst(findings: readonly Finding[]): readonly Finding[] {
  return findings.toSorted((one, other) => ORDER[one.level] - ORDER[other.level]);
}

function aboutCurrency(arrives: Currency, account: string): Finding {
  if (account === 'unknown') return { kind: 'currency-unknown', level: 'watch', arrives };
  return account === arrives ? { kind: 'currency-matches', level: 'fine', currency: arrives } : { kind: 'currency-mismatch', level: 'stop', arrives, account };
}

/** `country`: where the money goes. The United States have no IBAN. */
function aboutAccount(account: string, country: string): readonly Finding[] {
  if (account.trim() === '') return [];
  if (!looksLikeIban(account)) return country === 'US' ? [] : [{ kind: 'account-not-iban', level: 'watch' }];
  const check = checkIban(account);
  if ('problem' in check) return [{ kind: 'account-wrong', level: 'stop', problem: check.problem }];
  return check.country === country ? [{ kind: 'account-right', level: 'fine' }] : [{ kind: 'account-elsewhere', level: 'stop', country: check.country }];
}

function aboutCharges(charges: Charges): Finding {
  return { kind: 'charges', level: charges === 'OUR' ? 'fine' : 'watch', charges };
}

export interface Plan {
  readonly country: string;
  readonly account: string;
  readonly accountCurrency: AccountCurrency;
  readonly arrives: Currency;
  readonly charges: Charges;
  readonly sendOn: Day;
  readonly workingDays: number;
  readonly deadline: Day | null;
  readonly calendars: readonly Calendar[];
}

function aboutTime({ sendOn, workingDays, deadline, calendars }: Plan): readonly Finding[] {
  const wait = waitFor(sendOn, workingDays, calendars);
  if (isMissing(wait)) return [{ kind: 'no-calendar', level: 'watch', year: wait.missingYear }];
  if (deadline === null) return [];
  const { arrival } = wait;
  if (arrival === deadline) return [{ kind: 'arrives-just', level: 'watch', arrival }];
  const last = lastDayToSend(deadline, workingDays, calendars);
  const lastDay = isMissing(last) ? null : last;
  return [arrival > deadline ? { kind: 'arrives-late', level: 'stop', arrival, lastDay } : { kind: 'arrives-in-time', level: 'fine', arrival, lastDay }];
}

/** What to know before sending the money. */
export function checkPlan(plan: Plan): readonly Finding[] {
  return worstFirst([aboutCurrency(plan.arrives, plan.accountCurrency), ...aboutAccount(plan.account, plan.country), ...aboutTime(plan), aboutCharges(plan.charges)]);
}

export interface Sent {
  readonly sent: Money;
  readonly arrives: Money;
  /** What the person says the account is in. */
  readonly accountCurrency: AccountCurrency;
  /** What the message of the bank says the account is in, if it says so. */
  readonly statedCurrency: string | null;
  /** Null when only four figures were copied: then nothing is known about the charges, or the tracking number. */
  readonly message: { readonly charges: Charges; readonly uetr: string | null; readonly account: string | null } | null;
  readonly country: string;
  readonly sentOn: Day;
  readonly today: Day;
  readonly workingDays: number;
  readonly calendars: readonly Calendar[];
}

function aboutAmounts(sent: Money, arrives: Money): readonly Finding[] {
  if (sent.currency !== arrives.currency) return [{ kind: 'converted', level: 'watch', sent, arrives }];
  return arrives.cents < sent.cents ? [{ kind: 'deducted', level: 'watch', sent, arrives }] : [];
}

function aboutDelay({ sentOn, today, workingDays: of, calendars }: Sent): Finding {
  if (sentOn > today) return { kind: 'sent-after-today', level: 'stop' };
  const wait = waitFor(sentOn, of, calendars);
  if (isMissing(wait)) return { kind: 'no-calendar', level: 'watch', year: wait.missingYear };
  // by the day and not by the count, which stands still on a weekend and has no answer in a year without calendar
  if (today > wait.arrival) return { kind: 'overdue', level: 'stop', arrival: wait.arrival };
  if (today === wait.arrival) return { kind: 'due', level: 'watch', of };
  return { kind: 'waiting', level: 'fine', passed: wait.days.findLast(({ day, count }) => day <= today && count !== null)?.count ?? 0, of };
}

/** The currency of the account: what the person says, or else what the message says. */
export function currencyOfAccount(yours: AccountCurrency, stated: string | null): string {
  return yours === 'unknown' ? (stated ?? yours) : yours;
}

/** What a payment that has already left says about itself. */
export function checkSent(payment: Sent): readonly Finding[] {
  const { accountCurrency: yours, statedCurrency: stated, message } = payment;
  const findings: Finding[] = [aboutCurrency(payment.arrives.currency, currencyOfAccount(yours, stated))];
  if (stated !== null && yours !== 'unknown' && stated !== yours) findings.push({ kind: 'account-currency-disputed', level: 'watch', yours, message: stated });
  findings.push(...aboutAmounts(payment.sent, payment.arrives), aboutDelay(payment));
  if (message) {
    findings.push(...aboutAccount(message.account ?? '', payment.country), aboutCharges(message.charges));
    findings.push(message.uetr === null ? { kind: 'no-tracking', level: 'watch' } : { kind: 'tracking', level: 'fine', uetr: message.uetr });
  }
  return worstFirst(findings);
}
