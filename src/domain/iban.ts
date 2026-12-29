export type IbanProblem = 'characters' | 'length' | 'checksum';

/** Lengths of the IBAN registry, for the countries this page sends to. */
const LENGTHS: Readonly<Record<string, number>> = { TR: 26, GB: 22, CH: 21 };

export type IbanCheck = { readonly country: string } | { readonly problem: IbanProblem };

export function cleanIban(text: string): string {
  return text.replace(/[\s-]/g, '').toUpperCase();
}

/** True if it starts like an IBAN: two letters and two digits. */
export function looksLikeIban(text: string): boolean {
  return /^[A-Z]{2}\d{2}/.test(cleanIban(text));
}

/** Checks the shape, the length and the two check digits (ISO 7064, 97-10). It cannot know whether the account exists. */
export function checkIban(text: string): IbanCheck {
  const iban = cleanIban(text);
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]*$/.test(iban)) return { problem: 'characters' };
  const country = iban.slice(0, 2);
  const length = LENGTHS[country];
  if (length === undefined ? iban.length < 15 || iban.length > 34 : iban.length !== length) return { problem: 'length' };
  let rest = 0;
  for (const letter of iban.slice(4) + iban.slice(0, 4)) {
    const value = Number.parseInt(letter, 36);
    rest = (rest * (value > 9 ? 100 : 10) + value) % 97;
  }
  return rest === 1 ? { country } : { problem: 'checksum' };
}
