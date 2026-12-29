import type { Destination } from '../calendars/holidays.ts';
import type { Day } from '../domain/day.ts';
import type { AccountCurrency } from '../domain/advice.ts';
import type { Currency, Money } from '../domain/money.ts';

export type LetterLanguage = 'es' | 'en' | 'tr';

/** A bank that sends euros is in the euro area, so nobody needs a letter to it in Turkish. */
export const LANGUAGES_FOR = { bank: ['es', 'en'], payee: ['en', 'es', 'tr'] } as const satisfies Readonly<Record<string, readonly LetterLanguage[]>>;

export interface LetterFacts {
  readonly sent: Money;
  readonly arrives: Money;
  readonly accountCurrency: AccountCurrency;
  readonly sentOn: Day;
  readonly uetr: string | null;
}

const LOCALES: Readonly<Record<LetterLanguage, string>> = { es: 'es-ES', en: 'en-GB', tr: 'tr-TR' };

/** The currency goes as its code, which means the same in every language. */
function amount({ currency, cents }: Money, language: LetterLanguage): string {
  return `${new Intl.NumberFormat(LOCALES[language], { minimumFractionDigits: 2, useGrouping: 'always' }).format(cents / 100)} ${currency}`;
}

function date(day: Day, language: LetterLanguage): string {
  return new Intl.DateTimeFormat(LOCALES[language], { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
}

function mismatch({ arrives, accountCurrency }: LetterFacts): boolean {
  return accountCurrency !== 'unknown' && accountCurrency !== arrives.currency;
}

function letter(...lines: readonly (string | false)[]): string {
  return lines.filter((line) => line !== false).join('\n');
}

/** To the bank that sent the money: it is the only one that has to answer the payer. */
export function letterToBank(facts: LetterFacts, language: 'es' | 'en'): string {
  const [sent, arrives, day] = [amount(facts.sent, language), amount(facts.arrives, language), date(facts.sentOn, language)];
  const converted = facts.sent.currency !== facts.arrives.currency;
  if (language === 'es') {
    return letter(
      'Hola:',
      '',
      `El ${day} ordené una transferencia internacional de ${sent}. El beneficiario me dice que no la ha recibido.`,
      facts.uetr !== null && `Número de seguimiento (UETR): ${facts.uetr}`,
      converted && `El justificante indica que llegan ${arrives}.`,
      mismatch(facts) && `La cuenta de destino es en ${facts.accountCurrency}, así que la divisa no coincide.`,
      '',
      'Os pido, por favor:',
      `1. El mensaje interbancario de la operación (pacs.008 o MT103)${facts.uetr === null ? ', con su número de seguimiento UETR' : ''}.`,
      '2. En qué banco está el dinero ahora mismo y en qué estado: en curso, retenido, abonado o rechazado.',
      mismatch(facts) && '3. Qué opciones hay: que el banco de destino lo abone convirtiéndolo, o que se anule. En cada caso, cuánto tarda y qué cuesta.',
      '',
      'No voy a enviar otra transferencia hasta saber qué pasa con esta.',
      '',
      'Gracias.',
    );
  }
  return letter(
    'Hello,',
    '',
    `On ${day} I ordered an international transfer of ${sent}. The payee tells me it has not arrived.`,
    facts.uetr !== null && `Tracking number (UETR): ${facts.uetr}`,
    converted && `The receipt says that ${arrives} will arrive.`,
    mismatch(facts) && `The payee's account is in ${facts.accountCurrency}, so the currency does not match.`,
    '',
    'Please send me:',
    `1. The interbank message of this payment (pacs.008 or MT103)${facts.uetr === null ? ', with its UETR tracking number' : ''}.`,
    '2. Which bank has the money right now, and its status: in progress, on hold, credited or rejected.',
    mismatch(facts) && '3. The options: that the payee’s bank converts and credits it, or that it is cancelled. For each, how long it takes and what it costs.',
    '',
    'I will not send another transfer until I know what is happening with this one.',
    '',
    'Thank you.',
  );
}

/** To whoever is waiting for the money: their bank can look for it too, but only if they ask. */
export function letterToPayee(facts: LetterFacts, language: LetterLanguage): string {
  const [sent, arrives, day] = [amount(facts.sent, language), amount(facts.arrives, language), date(facts.sentOn, language)];
  const converted = facts.sent.currency !== facts.arrives.currency;
  const wrong = mismatch(facts);
  switch (language) {
    case 'es':
      return letter(
        'Hola:',
        '',
        `El ${day} os envié una transferencia de ${sent}${converted ? `, que os llega como ${arrives}` : ''}.`,
        facts.uetr !== null && `Número de seguimiento (UETR): ${facts.uetr}`,
        '',
        '¿Podéis pedir a vuestro banco que la busque con esos datos?',
        wrong && `Vuestra cuenta es en ${facts.accountCurrency} y el pago llega en ${facts.arrives.currency}. Si el banco lo tiene retenido por eso, ¿puede abonarlo convirtiéndolo?`,
        '¿Aceptáis mientras tanto el justificante del banco, o hay otra forma de pagar?',
        '',
        'Gracias.',
      );
    case 'en':
      return letter(
        'Hello,',
        '',
        `On ${day} I sent you a transfer of ${sent}${converted ? `, which reaches you as ${arrives}` : ''}.`,
        facts.uetr !== null && `Tracking number (UETR): ${facts.uetr}`,
        '',
        'Could you ask your bank to look for it with these details?',
        wrong && `Your account is in ${facts.accountCurrency} and the payment arrives in ${facts.arrives.currency}. If the bank is holding it because of that, can it convert and credit it?`,
        'Would you accept the receipt from my bank in the meantime, or is there another way to pay?',
        '',
        'Thank you.',
      );
    case 'tr':
      return letter(
        'Merhaba,',
        '',
        `${day} tarihinde size ${sent} tutarında bir havale gönderdim.${converted ? ` Bu tutar size ${arrives} olarak ulaşacak.` : ''}`,
        facts.uetr !== null && `Takip numarası (UETR): ${facts.uetr}`,
        '',
        'Bu bilgilerle bankanızdan ödemeyi aramasını rica edebilir misiniz?',
        wrong && `Hesabınızın para birimi ${facts.accountCurrency}, ödemenin para birimi ise ${facts.arrives.currency}. Banka ödemeyi bu nedenle bekletiyorsa, tutarı çevirip hesabınıza geçirebilir mi?`,
        'Bu süre içinde bankamın dekontunu kabul eder misiniz, yoksa başka bir ödeme yolu var mı?',
        '',
        'Teşekkür ederim.',
      );
  }
}

/** Before sending: the one question that would have avoided it all. */
export function questionToPayee(country: Destination, arrives: Currency, language: LetterLanguage): string {
  const account = country === 'US';
  switch (language) {
    case 'es':
      return `Hola: antes de enviaros la transferencia necesito confirmar un dato. ¿En qué divisa es la cuenta que me habéis dado? Mi banco va a enviar ${arrives}. ¿Me confirmáis también ${account ? 'el número de cuenta, el routing number' : 'el IBAN'} y el nombre exacto del titular?`;
    case 'en':
      return `Hello, before I send you the transfer I need to confirm one thing. Which currency is the account you gave me in? My bank is going to send ${arrives}. Could you also confirm the ${account ? 'account number, the routing number' : 'IBAN'} and the exact name of the account holder?`;
    case 'tr':
      return `Merhaba, havaleyi göndermeden önce bir bilgiyi doğrulamam gerekiyor. Bana verdiğiniz hesabın para birimi nedir? Bankam ödemeyi ${arrives} olarak gönderecek. ${account ? 'Hesap numarasını, routing number bilgisini' : 'IBAN numarasını'} ve hesap sahibinin tam adını da teyit edebilir misiniz?`;
  }
}
