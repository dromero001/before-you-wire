import { calendarsFor } from './calendars/holidays.ts';
import { checkPlan } from './domain/advice.ts';
import { isDay } from './domain/day.ts';
import type { BeforeForm } from './examples.ts';
import { AccountCurrencyField, CountryField, CurrencyField, DayField, SelectField, TextField, WorkingDaysField } from './fields.tsx';
import { useSpeech } from './language.ts';
import { Letter } from './Letters.tsx';
import { LANGUAGES_FOR, questionToPayee } from './letters/letters.ts';
import { Findings, WaitDays } from './Outcome.tsx';

interface Props {
  readonly form: BeforeForm;
  readonly onChange: (form: BeforeForm) => void;
}

export function Before({ form, onChange }: Props) {
  const { t } = useSpeech();
  const set = (changes: Partial<BeforeForm>) => onChange({ ...form, ...changes });
  const { sendOn, country, arrives, workingDays } = form;
  const calendars = calendarsFor(country, arrives);

  return (
    <>
      <section aria-labelledby="payment" className="card">
        <h2 id="payment">{t.payment}</h2>
        <div className="grid">
          <CountryField value={country} onChange={(chosen) => set({ country: chosen })} />
          <TextField label={country === 'US' ? t.accountUs : t.account} help={t.accountHelp} value={form.account} onChange={(account) => set({ account })} />
          <CurrencyField label={t.arrivesIn} help={t.arrivesInHelp} value={arrives} onChange={(currency) => set({ arrives: currency })} />
          <AccountCurrencyField value={form.accountCurrency} onChange={(accountCurrency) => set({ accountCurrency })} />
          <SelectField
            label={t.charges}
            value={form.charges}
            options={[
              ['OUR', t.chargesNames.OUR],
              ['SHA', t.chargesNames.SHA],
              ['BEN', t.chargesNames.BEN],
            ]}
            onChange={(charges) => set({ charges })}
          />
          <WorkingDaysField value={workingDays} onChange={(chosen) => set({ workingDays: chosen })} />
          <DayField label={t.sendOn} value={sendOn} onChange={(day) => set({ sendOn: day })} />
          <DayField label={t.deadline} help={t.optional} optional value={form.deadline} onChange={(deadline) => set({ deadline })} />
        </div>
      </section>

      {isDay(sendOn) && (
        <>
          <Findings origin="form" findings={checkPlan({ ...form, sendOn, deadline: isDay(form.deadline) ? form.deadline : null, calendars })} />
          <WaitDays sent={sendOn} workingDays={workingDays} calendars={calendars} />
        </>
      )}

      <section aria-labelledby="letters" className="card">
        <h2 id="letters">{t.letters}</h2>
        <Letter title={t.toPayee} languages={LANGUAGES_FOR.payee} write={(language) => questionToPayee(country, arrives, language)} />
      </section>
    </>
  );
}
