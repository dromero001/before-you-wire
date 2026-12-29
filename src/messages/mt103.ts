import type { Charges } from '../domain/advice.ts';
import { isDay } from '../domain/day.ts';
import { isCurrency, type Money } from '../domain/money.ts';
import { type Payment, toUetr, Unreadable } from './payment.ts';

const CHARGES: ReadonlyMap<string, Charges> = new Map([['OUR', 'OUR'], ['SHA', 'SHA'], ['BEN', 'BEN']]);

/** The fields by tag. A tag that comes twice is refused when it is asked for: there would be two answers. */
function fieldsOf(message: string): (field: string) => string | null {
  const fields = new Map<string, string[]>();
  let current: string[] | null = null;
  for (const line of message.split(/\r\n?|\n/)) {
    if (line.trim().startsWith('-}')) break;
    const [, tag, value = ''] = /^\s*(?:\{.*\{4:)?\s*:(\d{2}[A-Z]?):(.*)$/.exec(line) ?? [];
    if (tag === undefined) current?.push(line.trim());
    else {
      current = [value.trim()];
      const same = fields.get(tag);
      // the second one is kept apart, under a name no message can use, so that asking for the tag finds both
      fields.set(same ? `${tag} again` : tag, current);
    }
  }
  return (field) => {
    if (fields.has(`${field} again`)) throw new Unreadable({ kind: 'repeated', field });
    return fields.get(field)?.join('\n').trim() || null;
  };
}

/** SWIFT writes the decimal comma always, even with nothing after it: `15000,`. */
function money(text: string, field: string): Money {
  const parts = /^([A-Z]{3})(\d{1,13}),(\d{0,2})$/.exec(text);
  if (!parts) throw new Unreadable({ kind: 'wrong', field });
  const [, currency = '', whole, decimals = ''] = parts;
  if (!isCurrency(currency)) throw new Unreadable({ kind: 'currency', currency });
  const cents = Number(whole) * 100 + Number(decimals.padEnd(2, '0'));
  if (cents === 0) throw new Unreadable({ kind: 'wrong', field });
  return { currency, cents };
}

function payeeOf(field: (tag: string) => string | null): { readonly account: string | null; readonly payee: string | null } {
  const [value, another] = ['59', '59A', '59F'].flatMap((tag) => field(tag) ?? []);
  if (another !== undefined) throw new Unreadable({ kind: 'repeated', field: '59' });
  if (value === undefined) throw new Unreadable({ kind: 'missing', field: '59' });
  const lines = value.split('\n');
  const account = lines[0]?.startsWith('/') ? lines.shift()?.slice(1) || null : null;
  return { account, payee: lines[0]?.replace(/^1\//, '') || null }; // 59F numbers its lines: 1/ is the name
}

/** Reads the older format: banks stopped sending it to each other in November 2025, but it is still what people are given or ask for. */
export function readMt103(message: string): Payment {
  const field = fieldsOf(message);
  const settled = field('32A');
  if (settled === null) throw new Unreadable({ kind: 'missing', field: '32A' });
  const settledOn = `20${settled.slice(0, 2)}-${settled.slice(2, 4)}-${settled.slice(4, 6)}`;
  if (!isDay(settledOn)) throw new Unreadable({ kind: 'wrong', field: '32A' });
  const arrives = money(settled.slice(6), '32A');
  const ordered = field('33B');
  const written = field('71A');
  if (written === null) throw new Unreadable({ kind: 'missing', field: '71A' });
  const charges = CHARGES.get(written);
  if (!charges) throw new Unreadable({ kind: 'wrong', field: '71A' });
  return {
    format: 'MT103',
    sent: ordered === null ? arrives : money(ordered, '33B'),
    arrives,
    settledOn,
    charges,
    uetr: toUetr(/\{121:([^}]*)\}/.exec(message)?.[1]?.trim() ?? null, '121'),
    ...payeeOf(field),
    accountCurrency: null,
    bank: field('57A')?.split('\n').at(-1) ?? null, // the BIC is the last line: an account can come before it
  };
}
