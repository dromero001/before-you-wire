import type { CalendarId, Destination, Holiday } from './calendars/holidays.ts';
import type { Charges, Finding } from './domain/advice.ts';
import type { Money } from './domain/money.ts';
import type { LetterLanguage } from './letters/letters.ts';
import type { MessageProblem } from './messages/payment.ts';

export type Language = 'es' | 'en';

/** How a language writes what the texts carry inside. */
export interface Writing {
  readonly money: (money: Money) => string;
  readonly day: (day: string) => string;
  readonly country: (code: string) => string;
}

export interface Explained {
  readonly title: string;
  readonly detail: string;
}

const en = {
  title: 'Is your international transfer about to go wrong?',
  intro: 'Check it before you send it, or find out what is wrong with one you have already sent. Everything is worked out in this page: nothing you write leaves it.',
  notTracking: 'This page does not know where your money is. Only your bank can see that.',
  language: 'Language',
  view: 'What do you need?',
  before: 'I have not sent it yet',
  after: 'I have already sent it',
  examples: 'Invented examples',
  exampleInUse: 'You are looking at an invented example. Change anything, or start with your own case.',
  exampleNames: { istanbul: 'The hospital in Istanbul', right: 'One that goes well', charges: 'Money lost on the way' },
  blank: 'Start with my case',
  payment: 'Your transfer',
  country: 'Country it goes to',
  account: 'IBAN of the payee',
  accountUs: 'Account number of the payee',
  accountHelp: 'Optional. It is only checked here.',
  accountCurrency: 'Currency of the payee’s account',
  accountCurrencyHelp: 'The payee has to tell you: an IBAN does not say it.',
  unknown: 'I do not know',
  arrivesIn: 'Currency that will arrive',
  arrivesInHelp: 'Look for it in the last step or on the receipt. It is not always the one you pay in.',
  charges: 'Who pays the charges',
  chargesNames: { OUR: 'I pay them all (OUR)', SHA: 'Shared (SHA)', BEN: 'The payee pays them all (BEN)' } satisfies Record<Charges, string>,
  sendOn: 'Day you send it',
  sentOn: 'Day you sent it',
  sentOnHelp: 'The day you ordered it. The value date of a message can be later.',
  today: 'Today',
  workingDays: 'Working days your bank says it takes',
  workingDaysHelp: '“24 to 72 hours” means 3 working days.',
  deadline: 'It has to be there by',
  optional: 'Optional',
  wrongDay: 'Choose a day.',
  wrongAmount: 'Write an amount, such as 8500 or 8,500.00.',
  receipt: 'What your receipt says',
  how: 'What do you have?',
  copy: 'The receipt from my bank',
  paste: 'The message between banks (pacs.008 or MT103)',
  youSent: 'Amount you sent',
  youSentCurrency: 'Currency you sent',
  willArrive: 'Amount that arrives',
  message: 'Paste the whole message',
  messageHelp: 'If your bank only gives you a normal receipt, ask for “the pacs.008 or the MT103”.',
  result: 'What we see',
  levels: { stop: 'Stop', watch: 'Watch out', fine: 'Right' },
  calendar: 'The days that count',
  calendarHelp: 'A day counts only if the banks are open on both sides, and so is the system that settles the currency.',
  sentHere: 'Sent',
  startsHere: 'Your bank starts',
  arrivesHere: 'Arrives',
  dayNumber: (count: number) => `Working day ${count}`,
  weekend: 'Weekend',
  summary: 'The payment, in plain words',
  format: 'Format',
  ordered: 'You sent',
  travels: 'Travels between banks as',
  rate: 'Exchange rate used',
  settledOn: 'Value date',
  to: 'To',
  bankOfPayee: 'Bank of the payee (BIC)',
  uetr: 'Tracking number (UETR)',
  letters: 'Messages ready to copy',
  toBank: 'To your bank',
  toPayee: 'To the payee',
  inLanguage: 'Language of the message',
  languageNames: { es: 'Spanish', en: 'English', tr: 'Turkish' } satisfies Record<LetterLanguage, string>,
  copyText: 'Copy',
  copied: 'Copied',
  notCopied: 'It could not be copied. Select the text and copy it by hand.',
  limits: 'Times are a guide: a bank can hold a payment to check it. This is not legal or financial advice.',
  years: (from: number, to: number, shorter: readonly string[]) =>
    `Holidays from ${from} to ${to}${shorter.length > 0 ? ` (${shorter.join(', ')})` : ''}, from official calendars; Switzerland 2026, from one that cites the official one. Half days count as closed.`,
  until: (calendar: string, year: number) => `${calendar}, to ${year}`,
  calendars: { euro: 'Euro system', TR: 'Turkey', GB: 'United Kingdom', CH: 'Switzerland', US: 'United States' } satisfies Record<CalendarId, string>,
  holidays: {
    newYear: 'New Year', berchtold: 'Berchtold’s Day', goodFriday: 'Good Friday', easterMonday: 'Easter Monday', labour: 'Labour Day', ascension: 'Ascension Day',
    whitMonday: 'Whit Monday', christmas: 'Christmas', saintStephen: 'Second day of Christmas', earlyMay: 'Early May bank holiday', springBank: 'Spring bank holiday', summerBank: 'Summer bank holiday',
    boxingDay: 'Boxing Day', martinLutherKing: 'Martin Luther King Day', washington: 'Washington’s Birthday', memorial: 'Memorial Day', juneteenth: 'Juneteenth',
    independence: 'Independence Day', labourUs: 'Labor Day', columbus: 'Columbus Day', veterans: 'Veterans Day', thanksgiving: 'Thanksgiving',
    ramadanEve: 'Eve of the Ramadan feast (half day)', ramadan: 'Ramadan feast', sovereignty: 'National Sovereignty Day', youth: 'Youth and Sports Day',
    sacrificeEve: 'Eve of the Feast of Sacrifice (half day)', sacrifice: 'Feast of Sacrifice', democracy: 'Democracy Day', victory: 'Victory Day',
    republicEve: 'Eve of Republic Day (half day)', republic: 'Republic Day',
  } satisfies Record<Holiday, string>,
};

export type Texts = typeof en;

const es: Texts = {
  title: '¿Va a salir mal tu transferencia internacional?',
  intro: 'Compruébala antes de enviarla, o averigua qué le pasa a una que ya enviaste. Todo se calcula en esta página: nada de lo que escribes sale de ella.',
  notTracking: 'Esta web no sabe dónde está tu dinero. Eso solo lo puede ver tu banco.',
  language: 'Idioma',
  view: '¿Qué necesitas?',
  before: 'Todavía no la he enviado',
  after: 'Ya la he enviado',
  examples: 'Ejemplos inventados',
  exampleInUse: 'Estás viendo un ejemplo inventado. Cambia lo que quieras o empieza con tu caso.',
  exampleNames: { istanbul: 'El hospital de Estambul', right: 'Una que va bien', charges: 'Dinero que se pierde por el camino' },
  blank: 'Empezar con mi caso',
  payment: 'Tu transferencia',
  country: 'País de destino',
  account: 'IBAN de quien cobra',
  accountUs: 'Número de cuenta de quien cobra',
  accountHelp: 'Opcional. Solo se comprueba aquí.',
  accountCurrency: 'Divisa de la cuenta de quien cobra',
  accountCurrencyHelp: 'Te la tiene que decir quien cobra: un IBAN no lo dice.',
  unknown: 'No lo sé',
  arrivesIn: 'Divisa que va a llegar',
  arrivesInHelp: 'Búscala en el último paso o en el justificante. No siempre es la que pagas tú.',
  charges: 'Quién paga los gastos',
  chargesNames: { OUR: 'Los pago todos yo (OUR)', SHA: 'Compartidos (SHA)', BEN: 'Los paga todos quien cobra (BEN)' },
  sendOn: 'Día en que la envías',
  sentOn: 'Día en que la enviaste',
  sentOnHelp: 'El día en que la ordenaste. La fecha valor de un mensaje puede ser posterior.',
  today: 'Hoy',
  workingDays: 'Días hábiles que dice tu banco',
  workingDaysHelp: '«De 24 a 72 horas» son 3 días hábiles.',
  deadline: 'Tiene que estar allí el',
  optional: 'Opcional',
  wrongDay: 'Elige un día.',
  wrongAmount: 'Escribe un importe, como 8500 o 8.500,00.',
  receipt: 'Lo que dice tu justificante',
  how: '¿Qué tienes?',
  copy: 'El justificante de mi banco',
  paste: 'El mensaje entre bancos (pacs.008 o MT103)',
  youSent: 'Importe que enviaste',
  youSentCurrency: 'Divisa que enviaste',
  willArrive: 'Importe que llega',
  message: 'Pega el mensaje entero',
  messageHelp: 'Si tu banco solo te da un justificante normal, pide «el pacs.008 o el MT103».',
  result: 'Lo que vemos',
  levels: { stop: 'Para', watch: 'Ojo', fine: 'Bien' },
  calendar: 'Los días que cuentan',
  calendarHelp: 'Un día cuenta solo si abren los bancos de los dos lados y el sistema que mueve la divisa.',
  sentHere: 'Enviada',
  startsHere: 'Tu banco empieza',
  arrivesHere: 'Llega',
  dayNumber: (count) => `Día hábil ${count}`,
  weekend: 'Fin de semana',
  summary: 'El pago, en palabras normales',
  format: 'Formato',
  ordered: 'Enviaste',
  travels: 'Viaja entre bancos como',
  rate: 'Cambio aplicado',
  settledOn: 'Fecha valor',
  to: 'Para',
  bankOfPayee: 'Banco de quien cobra (BIC)',
  uetr: 'Número de seguimiento (UETR)',
  letters: 'Mensajes listos para copiar',
  toBank: 'Para tu banco',
  toPayee: 'Para quien cobra',
  inLanguage: 'Idioma del mensaje',
  languageNames: { es: 'Español', en: 'Inglés', tr: 'Turco' },
  copyText: 'Copiar',
  copied: 'Copiado',
  notCopied: 'No se ha podido copiar. Selecciona el texto y cópialo a mano.',
  limits: 'Los plazos son orientativos: un banco puede retener un pago para revisarlo. Esto no es asesoramiento legal ni financiero.',
  years: (from, to, shorter) =>
    `Festivos de ${from} a ${to}${shorter.length > 0 ? ` (${shorter.join(', ')})` : ''}, de calendarios oficiales; Suiza 2026, de uno que cita al oficial. Los medios días cuentan como cerrados.`,
  until: (calendar, year) => `${calendar}, hasta ${year}`,
  calendars: { euro: 'Sistema del euro', TR: 'Turquía', GB: 'Reino Unido', CH: 'Suiza', US: 'Estados Unidos' },
  holidays: {
    newYear: 'Año Nuevo', berchtold: 'San Bertoldo', goodFriday: 'Viernes Santo', easterMonday: 'Lunes de Pascua', labour: 'Día del Trabajo', ascension: 'Ascensión',
    whitMonday: 'Lunes de Pentecostés', christmas: 'Navidad', saintStephen: 'Segundo día de Navidad', earlyMay: 'Festivo de principios de mayo', springBank: 'Festivo de primavera', summerBank: 'Festivo de verano',
    boxingDay: 'Boxing Day', martinLutherKing: 'Día de Martin Luther King', washington: 'Día de Washington', memorial: 'Día de los Caídos', juneteenth: 'Juneteenth',
    independence: 'Día de la Independencia', labourUs: 'Labor Day', columbus: 'Día de Colón', veterans: 'Día de los Veteranos', thanksgiving: 'Acción de Gracias',
    ramadanEve: 'Víspera de la fiesta del Ramadán (medio día)', ramadan: 'Fiesta del Ramadán', sovereignty: 'Día de la Soberanía Nacional', youth: 'Día de la Juventud y el Deporte',
    sacrificeEve: 'Víspera de la fiesta del Sacrificio (medio día)', sacrifice: 'Fiesta del Sacrificio', democracy: 'Día de la Democracia', victory: 'Día de la Victoria',
    republicEve: 'Víspera del Día de la República (medio día)', republic: 'Día de la República',
  },
};

export const TEXTS: Readonly<Record<Language, Texts>> = { es, en };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/** Where each currency of the finding was read, so that a person can look at it again. */
export type Origin = 'form' | 'pacs.008' | 'MT103';

const ORIGINS: Readonly<Record<Language, Readonly<Record<Origin, string>>>> = {
  en: { form: 'what you have written', 'pacs.008': 'the IntrBkSttlmAmt field of the message', MT103: 'field 32A of the message' },
  es: { form: 'lo que has escrito', 'pacs.008': 'el campo IntrBkSttlmAmt del mensaje', MT103: 'el campo 32A del mensaje' },
};

function inEnglish(finding: Finding, { money, day, country }: Writing, origin: string): Explained {
  switch (finding.kind) {
    case 'currency-mismatch':
      return { title: `${finding.arrives} will arrive at an account in ${finding.account}`, detail: `From ${origin}. The payee’s bank may convert it, hold it or send it back: each one decides. Sort it out now with your bank and the payee.` };
    case 'currency-unknown':
      return { title: 'Ask which currency the account is in', detail: `${finding.arrives} will arrive. If the account is in another currency, the payment can get stuck, and the IBAN does not say it.` };
    case 'currency-matches':
      return { title: `The currency matches: ${finding.currency}`, detail: `The one that arrives, from ${origin}, is the one of the account.` };
    case 'account-currency-disputed':
      return { title: `The message says the account is in ${finding.message}, and you say ${finding.yours}`, detail: 'Ask the payee again. Here we go by what you say.' };
    case 'account-wrong':
      return {
        title: 'The IBAN is wrong',
        detail: { checksum: 'Its check digits do not add up: some character is wrong or has changed places.', length: 'It does not have the length of its country: something is missing or left over.', characters: 'It has something that is neither a letter nor a digit.' }[finding.problem],
      };
    case 'account-elsewhere':
      return { title: `The IBAN is not from that country, but from ${country(finding.country)}`, detail: 'Check the country and the account with the payee.' };
    case 'account-not-iban':
      return { title: 'That is not an IBAN', detail: 'This country uses them. Ask the payee for it.' };
    case 'account-right':
      return { title: 'The IBAN is well written', detail: 'That does not mean that the account exists, or whose it is.' };
    case 'charges':
      return {
        OUR: { title: 'You pay the charges', detail: 'The whole amount should arrive. Your bank will charge you for it.' },
        SHA: { title: 'Less money can arrive', detail: 'With shared charges, the banks on the way can take theirs from the amount. For an exact amount, the option is OUR.' },
        BEN: { title: 'Less money will arrive', detail: 'With BEN, all the charges come out of the amount. For an exact amount, the option is OUR.' },
      }[finding.charges];
    case 'arrives-late':
      return { title: `It would arrive late: on ${day(finding.arrival)}`, detail: finding.lastDay === null ? 'Look for another way to pay.' : `To be there in time it had to leave by ${day(finding.lastDay)}. Look for another way to pay.` };
    case 'arrives-just':
      return { title: `It would arrive on the very day: ${day(finding.arrival)}`, detail: 'Any check by a bank would make it late. Have another way to pay ready.' };
    case 'arrives-in-time':
      return { title: `It would arrive on ${day(finding.arrival)}, in time`, detail: finding.lastDay === null ? 'With no delays.' : `The last day to send it is ${day(finding.lastDay)}.` };
    case 'no-calendar':
      return { title: `We do not have the holidays of ${finding.year}`, detail: 'So we cannot say when it arrives.' };
    case 'converted':
      return { title: `You sent ${money(finding.sent)} and ${money(finding.arrives)} travels`, detail: 'Your bank has changed the currency before sending it, even if you chose to pay in yours.' };
    case 'deducted':
      return { title: `${money({ currency: finding.sent.currency, cents: finding.sent.cents - finding.arrives.cents })} less than you sent arrives`, detail: 'The banks have taken their charges from the amount. The payee may ask you for the difference.' };
    case 'waiting':
      return { title: `It is still in time: ${plural(finding.passed, 'working day has', 'working days have')} gone by, out of ${finding.of}`, detail: 'Weekends and holidays do not count.' };
    case 'due':
      return { title: 'It should arrive today', detail: `Today is working day ${finding.of}. If it is not there at the end of the day, write to your bank.` };
    case 'overdue':
      return { title: `It is late: it should have arrived on ${day(finding.arrival)}`, detail: 'Write to your bank and to the payee. You have both messages below.' };
    case 'sent-after-today':
      return { title: 'The day you sent it is after today', detail: 'Check both dates: until they are right we cannot say whether it is late.' };
    case 'no-tracking':
      return { title: 'The message has no tracking number', detail: 'Ask your bank for the UETR: with it, any bank on the way can find the payment.' };
    case 'tracking':
      return { title: 'It has a tracking number', detail: `Give the payee this UETR, so that their bank can look for it: ${finding.uetr}` };
  }
}

function inSpanish(finding: Finding, { money, day, country }: Writing, origin: string): Explained {
  switch (finding.kind) {
    case 'currency-mismatch':
      return { title: `Van a llegar ${finding.arrives} a una cuenta en ${finding.account}`, detail: `Sale de ${origin}. El banco de quien cobra puede convertirlo, retenerlo o devolverlo: cada uno decide. Acláralo ya con tu banco y con quien cobra.` };
    case 'currency-unknown':
      return { title: 'Pregunta en qué divisa es la cuenta', detail: `Van a llegar ${finding.arrives}. Si la cuenta es en otra divisa, el pago se puede atascar, y el IBAN no lo dice.` };
    case 'currency-matches':
      return { title: `La divisa coincide: ${finding.currency}`, detail: `La que llega, según ${origin}, es la de la cuenta.` };
    case 'account-currency-disputed':
      return { title: `El mensaje dice que la cuenta es en ${finding.message}, y tú, que en ${finding.yours}`, detail: 'Vuelve a preguntar a quien cobra. Aquí hacemos caso a lo que dices tú.' };
    case 'account-wrong':
      return {
        title: 'El IBAN está mal',
        detail: { checksum: 'No cuadran sus dígitos de control: hay algún carácter mal o cambiado de sitio.', length: 'No tiene la longitud de su país: falta o sobra algo.', characters: 'Tiene algo que no es ni letra ni número.' }[finding.problem],
      };
    case 'account-elsewhere':
      return { title: `El IBAN no es de ese país, sino de ${country(finding.country)}`, detail: 'Revisa el país y la cuenta con quien cobra.' };
    case 'account-not-iban':
      return { title: 'Eso no es un IBAN', detail: 'En ese país se usan. Pídeselo a quien cobra.' };
    case 'account-right':
      return { title: 'El IBAN está bien escrito', detail: 'Eso no quiere decir que la cuenta exista, ni de quién es.' };
    case 'charges':
      return {
        OUR: { title: 'Los gastos los pagas tú', detail: 'Debería llegar el importe entero. Tu banco te lo cobrará.' },
        SHA: { title: 'Puede llegar menos dinero', detail: 'Con gastos compartidos, los bancos del camino pueden cobrarse del importe. Para que llegue exacto, la opción es OUR.' },
        BEN: { title: 'Va a llegar menos dinero', detail: 'Con BEN, todos los gastos salen del importe. Para que llegue exacto, la opción es OUR.' },
      }[finding.charges];
    case 'arrives-late':
      return { title: `Llegaría tarde: el ${day(finding.arrival)}`, detail: finding.lastDay === null ? 'Busca otra forma de pagar.' : `Para llegar a tiempo tenía que salir como muy tarde el ${day(finding.lastDay)}. Busca otra forma de pagar.` };
    case 'arrives-just':
      return { title: `Llegaría el mismo día: el ${day(finding.arrival)}`, detail: 'Cualquier revisión de un banco haría que llegara tarde. Ten preparada otra forma de pagar.' };
    case 'arrives-in-time':
      return { title: `Llegaría el ${day(finding.arrival)}, a tiempo`, detail: finding.lastDay === null ? 'Si no hay retrasos.' : `El último día para enviarla es el ${day(finding.lastDay)}.` };
    case 'no-calendar':
      return { title: `No tenemos los festivos de ${finding.year}`, detail: 'Así que no podemos decir cuándo llega.' };
    case 'converted':
      return { title: `Enviaste ${money(finding.sent)} y viajan ${money(finding.arrives)}`, detail: 'Tu banco ha cambiado la divisa antes de enviarla, aunque eligieras pagar en la tuya.' };
    case 'deducted':
      return { title: `Llegan ${money({ currency: finding.sent.currency, cents: finding.sent.cents - finding.arrives.cents })} menos de lo que enviaste`, detail: 'Los bancos se han cobrado sus gastos del importe. Quien cobra puede pedirte la diferencia.' };
    case 'waiting':
      return { title: `Todavía está en plazo: ${plural(finding.passed, 'día hábil', 'días hábiles')} de ${finding.of}`, detail: 'Los fines de semana y los festivos no cuentan.' };
    case 'due':
      return { title: 'Debería llegar hoy', detail: `Hoy es el día hábil ${finding.of}. Si al acabar el día no está, escribe a tu banco.` };
    case 'overdue':
      return { title: `Va con retraso: debía haber llegado el ${day(finding.arrival)}`, detail: 'Escribe a tu banco y a quien cobra. Tienes los dos mensajes más abajo.' };
    case 'sent-after-today':
      return { title: 'El día en que la enviaste es posterior a hoy', detail: 'Revisa las dos fechas: hasta que estén bien no podemos decir si va con retraso.' };
    case 'no-tracking':
      return { title: 'El mensaje no trae número de seguimiento', detail: 'Pide el UETR a tu banco: con él, cualquier banco del camino puede encontrar el pago.' };
    case 'tracking':
      return { title: 'Tiene número de seguimiento', detail: `Da este UETR a quien cobra, para que su banco lo busque: ${finding.uetr}` };
  }
}

export function explain(finding: Finding, language: Language, writing: Writing, origin: Origin): Explained {
  return (language === 'es' ? inSpanish : inEnglish)(finding, writing, ORIGINS[language][origin]);
}

export function explainProblem(problem: MessageProblem, language: Language): string {
  const spanish = language === 'es';
  switch (problem.kind) {
    case 'empty':
      return '';
    case 'too-long':
      return spanish ? 'Es demasiado largo para ser un pago.' : 'It is too long to be a payment.';
    case 'unknown-format':
      return spanish ? 'No es un pacs.008 ni un MT103. Si es un justificante normal, copia sus datos con la otra opción.' : 'It is neither a pacs.008 nor an MT103. If it is a normal receipt, copy its details with the other option.';
    case 'not-xml':
      return spanish ? 'El XML está incompleto o roto. Pega el mensaje entero.' : 'The XML is incomplete or broken. Paste the whole message.';
    case 'has-doctype':
      return spanish ? 'Trae una declaración DOCTYPE, que ningún banco usa. No lo leemos.' : 'It has a DOCTYPE declaration, which no bank uses. We do not read it.';
    case 'several-payments':
      return spanish ? 'Trae varios pagos. Pega solo el tuyo.' : 'It has several payments. Paste only yours.';
    case 'missing':
      return spanish ? `Falta el campo ${problem.field}. Pega el mensaje entero.` : `The ${problem.field} field is missing. Paste the whole message.`;
    case 'repeated':
      return spanish ? `El campo ${problem.field} está dos veces, y no sabemos cuál vale.` : `The ${problem.field} field is there twice, and we cannot tell which one is right.`;
    case 'wrong':
      return spanish ? `No entendemos el campo ${problem.field}.` : `We do not understand the ${problem.field} field.`;
    case 'currency':
      return spanish ? `No tenemos calendario para la divisa «${problem.currency}».` : `We have no calendar for the currency “${problem.currency}”.`;
  }
}

/** The names of the countries it sends to, in the order of the list. */
export function countryName(destination: Destination, language: Language): string {
  return TEXTS[language].calendars[destination];
}
