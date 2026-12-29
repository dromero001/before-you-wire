import type { Charges } from '../domain/advice.ts';
import type { Day } from '../domain/day.ts';
import type { Money } from '../domain/money.ts';

export type Format = 'pacs.008' | 'MT103';

/** What both formats say about a payment, in the same words. */
export interface Payment {
  readonly format: Format;
  /** What the payer ordered. */
  readonly sent: Money;
  /** What travels between the banks, and in which currency. */
  readonly arrives: Money;
  readonly settledOn: Day;
  readonly charges: Charges;
  /** The tracking number: the banks can follow the payment with it. */
  readonly uetr: string | null;
  readonly account: string | null;
  /** The currency of the account, when the message says it. */
  readonly accountCurrency: string | null;
  readonly payee: string | null;
  /** The BIC of the bank of the payee. */
  readonly bank: string | null;
}

export type MessageProblem =
  | { readonly kind: 'empty' | 'too-long' | 'unknown-format' | 'not-xml' | 'has-doctype' | 'several-payments' }
  | { readonly kind: 'missing' | 'repeated' | 'wrong'; readonly field: string }
  | { readonly kind: 'currency'; readonly currency: string };

export type Reading = { readonly payment: Payment } | { readonly problem: MessageProblem };

/** Thrown inside a reader and turned into a result by `readMessage`: a message is read whole or not at all. */
export class Unreadable extends Error {
  readonly problem: MessageProblem;
  constructor(problem: MessageProblem) {
    super(problem.kind);
    this.problem = problem;
  }
}

const UETR = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** A tracking number with a letter wrong is worse than none: the bank would look for another payment. */
export function toUetr(text: string | null, field: string): string | null {
  if (text === null) return null;
  if (!UETR.test(text)) throw new Unreadable({ kind: 'wrong', field });
  return text.toLowerCase();
}
