/** The currencies this page has a calendar for. All of them have cents. */
export const CURRENCIES = ['EUR', 'TRY', 'GBP', 'CHF', 'USD'] as const;
export type Currency = (typeof CURRENCIES)[number];

export interface Money {
  readonly currency: Currency;
  /** A whole number of cents. */
  readonly cents: number;
}

export function isCurrency(text: string): text is Currency {
  return (CURRENCIES as readonly string[]).includes(text);
}

/**
 * The cents in what a person typed, or null. `1.234,56`, `1,234.56`, `1 234,5` and `1234` are all clear, and so is `1.234`: no amount of
 * these currencies has three decimals, so the point separates thousands. `0.500` is not: no thousands start with a zero.
 */
export function parseCents(text: string): number | null {
  const clean = text.trim().replace(/[\s  ']/g, '');
  const parts = /^(\d+|[1-9]\d{0,2}(?:\.\d{3})+|[1-9]\d{0,2}(?:,\d{3})+)(?:([.,])(\d{1,2}))?$/.exec(clean);
  const [, whole = '', point, decimals = ''] = parts ?? [];
  if (!parts || (point !== undefined && whole.includes(point))) return null;
  const cents = Number(whole.replace(/[.,]/g, '')) * 100 + Number(decimals.padEnd(2, '0'));
  return cents > 0 && Number.isSafeInteger(cents) ? cents : null;
}
