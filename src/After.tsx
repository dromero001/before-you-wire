import { useMemo } from 'react';
import { calendarsFor, DESTINATIONS } from './calendars/holidays.ts';
import { checkSent, currencyOfAccount } from './domain/advice.ts';
import { isDay } from './domain/day.ts';
import { checkIban } from './domain/iban.ts';
import { type Money, parseCents } from './domain/money.ts';
import type { AfterForm } from './examples.ts';
import { AccountCurrencyField, Choice, CountryField, CurrencyField, DayField, LongTextField, TextField, WorkingDaysField } from './fields.tsx';
import { useSpeech } from './language.ts';
import { Letter } from './Letters.tsx';
import { LANGUAGES_FOR, letterToBank, letterToPayee } from './letters/letters.ts';
import type { Payment } from './messages/payment.ts';
import { readMessage } from './messages/readMessage.ts';
import { UETR as EXAMPLE_UETR } from './messages/samples.ts';
import { Findings, WaitDays } from './Outcome.tsx';
import { explainProblem } from './texts.ts';

interface Props {
  readonly form: AfterForm;
  readonly onChange: (form: AfterForm) => void;
  /** Called with a message that is not the one of the example: the invented data cannot stay around it. */
  readonly onOwnMessage: (message: string) => void;
}

/** The country is in the message. The day it was sent is not: the value date can be days later. */
export function withMessage(form: AfterForm, message: string): AfterForm {
  const reading = readMessage(message);
  if ('problem' in reading) return { ...form, message };
  const { account } = reading.payment;
  const check = account === null ? null : checkIban(account);
  const country = check && 'country' in check ? DESTINATIONS.find((destination) => destination === check.country) : undefined;
  return { ...form, message, country: country ?? form.country };
}

function Summary({ payment }: { readonly payment: Payment }) {
  const { t, money, day, rate } = useSpeech();
  const { sent, arrives } = payment;
  const rows: readonly (readonly [string, string | null])[] = [
    [t.format, payment.format],
    [t.ordered, money(sent)],
    [t.travels, money(arrives)],
    [t.rate, sent.currency === arrives.currency ? null : `1 ${sent.currency} = ${rate(arrives.cents / sent.cents)} ${arrives.currency}`],
    [t.settledOn, day(payment.settledOn)],
    [t.charges, t.chargesNames[payment.charges]],
    [t.to, payment.payee],
    [t.bankOfPayee, payment.bank],
    [t.uetr, payment.uetr],
  ];
  return (
    <section aria-labelledby="summary" className="card">
      <h2 id="summary">{t.summary}</h2>
      <dl>
        {rows.map(([name, value]) =>
          value === null ? null : (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ),
        )}
      </dl>
    </section>
  );
}

export function After({ form, onChange, onOwnMessage }: Props) {
  const { t, language } = useSpeech();
  const set = (changes: Partial<AfterForm>) => onChange({ ...form, ...changes });
  const { how, sentOn, today, country, workingDays, accountCurrency } = form;

  const reading = useMemo(() => readMessage(form.message), [form.message]);
  const payment = how === 'paste' && 'payment' in reading ? reading.payment : null;
  const [sentCents, arrivesCents] = [parseCents(form.sent), parseCents(form.arrives)];
  const copied: { readonly sent: Money; readonly arrives: Money } | null =
    how === 'copy' && sentCents !== null && arrivesCents !== null
      ? { sent: { currency: form.sentCurrency, cents: sentCents }, arrives: { currency: form.arrivesCurrency, cents: arrivesCents } }
      : null;
  const known = payment ?? copied;
  const calendars = known && calendarsFor(country, known.arrives.currency);
  const wrongAmount = (text: string, cents: number | null) => (text !== '' && cents === null ? t.wrongAmount : undefined);

  return (
    <>
      <section aria-labelledby="receipt" className="card">
        <h2 id="receipt">{t.receipt}</h2>
        <Choice
          legend={t.how}
          value={how}
          options={[
            ['copy', t.copy],
            ['paste', t.paste],
          ]}
          onChange={(chosen) => set({ how: chosen })}
        />
        {how === 'copy' ? (
          <div className="grid">
            <TextField label={t.youSent} amount value={form.sent} wrong={wrongAmount(form.sent, sentCents)} onChange={(sent) => set({ sent })} />
            <CurrencyField label={t.youSentCurrency} value={form.sentCurrency} onChange={(sentCurrency) => set({ sentCurrency })} />
            <TextField label={t.willArrive} amount value={form.arrives} wrong={wrongAmount(form.arrives, arrivesCents)} onChange={(arrives) => set({ arrives })} />
            <CurrencyField label={t.arrivesIn} value={form.arrivesCurrency} onChange={(arrivesCurrency) => set({ arrivesCurrency })} />
          </div>
        ) : (
          <LongTextField
            label={t.message}
            help={t.messageHelp}
            value={form.message}
            wrong={'problem' in reading ? explainProblem(reading.problem, language) : undefined}
            onChange={(message) => {
              const typed = readMessage(message);
              if ('payment' in typed && typed.payment.uetr !== EXAMPLE_UETR) onOwnMessage(message);
              else onChange(withMessage(form, message));
            }}
          />
        )}
        <div className="grid">
          <CountryField value={country} onChange={(chosen) => set({ country: chosen })} />
          <AccountCurrencyField value={accountCurrency} onChange={(chosen) => set({ accountCurrency: chosen })} />
          <DayField label={t.sentOn} help={t.sentOnHelp} value={sentOn} onChange={(day) => set({ sentOn: day })} />
          <DayField label={t.today} value={today} onChange={(day) => set({ today: day })} />
          <WorkingDaysField value={workingDays} onChange={(chosen) => set({ workingDays: chosen })} />
        </div>
      </section>

      {known && calendars && isDay(sentOn) && isDay(today) && (
        <>
          <Findings
            origin={payment?.format ?? 'form'}
            findings={checkSent({
              sent: known.sent,
              arrives: known.arrives,
              accountCurrency,
              statedCurrency: payment?.accountCurrency ?? null,
              message: payment,
              country,
              sentOn,
              today,
              workingDays,
              calendars,
            })}
          />
          {payment && <Summary payment={payment} />}
          <WaitDays sent={sentOn} workingDays={workingDays} calendars={calendars} />
          <Letters facts={{ sent: known.sent, arrives: known.arrives, accountCurrency: currencyOfAccount(accountCurrency, payment?.accountCurrency ?? null), sentOn, uetr: payment?.uetr ?? null }} />
        </>
      )}
    </>
  );
}

function Letters({ facts }: { readonly facts: Parameters<typeof letterToBank>[0] }) {
  const { t } = useSpeech();
  return (
    <section aria-labelledby="letters" className="card">
      <h2 id="letters">{t.letters}</h2>
      <div className="letters">
        <Letter title={t.toBank} languages={LANGUAGES_FOR.bank} write={(language) => letterToBank(facts, language)} />
        <Letter title={t.toPayee} languages={LANGUAGES_FOR.payee} write={(language) => letterToPayee(facts, language)} />
      </div>
    </section>
  );
}
