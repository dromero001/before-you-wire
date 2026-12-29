import { type ReactNode, useId } from 'react';
import { DESTINATIONS, type Destination } from './calendars/holidays.ts';
import type { AccountCurrency } from './domain/advice.ts';
import { isDay } from './domain/day.ts';
import { CURRENCIES, type Currency } from './domain/money.ts';
import { useSpeech } from './language.ts';
import { countryName } from './texts.ts';

interface Common {
  readonly label: string;
  readonly help?: string;
  /** What is wrong with it, or nothing. */
  readonly wrong?: string | undefined;
}

interface FrameProps extends Common {
  readonly children: (attributes: { readonly id: string; readonly 'aria-describedby': string | undefined; readonly 'aria-invalid': boolean }) => ReactNode;
}

function Frame({ label, help, wrong, children }: FrameProps) {
  const id = useId();
  const described = [help && `${id}-help`, wrong && `${id}-wrong`].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': described || undefined, 'aria-invalid': Boolean(wrong) })}
      {help && (
        <p className="help" id={`${id}-help`}>
          {help}
        </p>
      )}
      {wrong && (
        <p className="wrong" id={`${id}-wrong`}>
          {wrong}
        </p>
      )}
    </div>
  );
}

interface TextProps extends Common {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly amount?: boolean;
}

export function TextField({ value, onChange, amount = false, ...common }: TextProps) {
  return (
    <Frame {...common}>
      {(attributes) => (
        <input {...attributes} value={value} inputMode={amount ? 'decimal' : 'text'} autoComplete="off" spellCheck={false} onChange={(event) => onChange(event.target.value)} />
      )}
    </Frame>
  );
}

export function LongTextField({ value, onChange, ...common }: TextProps) {
  return (
    <Frame {...common}>
      {(attributes) => <textarea {...attributes} value={value} rows={10} autoComplete="off" spellCheck={false} onChange={(event) => onChange(event.target.value)} />}
    </Frame>
  );
}

/** Chrome lets a year have six digits, so what comes out of here may not be a day: whoever uses it has to check. */
export function DayField({ value, onChange, optional = false, ...common }: TextProps & { readonly optional?: boolean }) {
  const { t } = useSpeech();
  return (
    <Frame {...common} wrong={isDay(value) || (optional && value === '') ? undefined : t.wrongDay}>
      {(attributes) => <input {...attributes} type="date" max="2099-12-31" value={value} onChange={(event) => onChange(event.target.value)} />}
    </Frame>
  );
}

interface SelectProps<T extends string> extends Common {
  readonly value: T;
  readonly options: readonly (readonly [T, string])[];
  readonly onChange: (value: T) => void;
}

export function SelectField<T extends string>({ value, options, onChange, ...common }: SelectProps<T>) {
  return (
    <Frame {...common}>
      {(attributes) => (
        <select
          {...attributes}
          value={value}
          onChange={(event) => {
            const chosen = options.find(([option]) => option === event.target.value);
            if (chosen) onChange(chosen[0]);
          }}
        >
          {options.map(([option, name]) => (
            <option key={option} value={option}>
              {name}
            </option>
          ))}
        </select>
      )}
    </Frame>
  );
}

const CODES = CURRENCIES.map((currency) => [currency, currency] as const);

export function CurrencyField(props: Omit<SelectProps<Currency>, 'options'>) {
  return <SelectField {...props} options={CODES} />;
}

export function AccountCurrencyField(props: Omit<SelectProps<AccountCurrency>, 'options' | 'label' | 'help'>) {
  const { t } = useSpeech();
  return <SelectField {...props} label={t.accountCurrency} help={t.accountCurrencyHelp} options={[['unknown', t.unknown], ...CODES]} />;
}

export function CountryField(props: Omit<SelectProps<Destination>, 'options' | 'label'>) {
  const { t, language } = useSpeech();
  return <SelectField {...props} label={t.country} options={DESTINATIONS.map((destination) => [destination, countryName(destination, language)])} />;
}

const DAY_COUNTS = Array.from({ length: 10 }, (_, index) => [String(index + 1), String(index + 1)] as const);

export function WorkingDaysField({ value, onChange }: { readonly value: number; readonly onChange: (value: number) => void }) {
  const { t } = useSpeech();
  return <SelectField label={t.workingDays} help={t.workingDaysHelp} value={String(value)} options={DAY_COUNTS} onChange={(chosen) => onChange(Number(chosen))} />;
}

interface ChoiceProps<T extends string> {
  readonly legend: string;
  readonly value: T;
  readonly options: readonly (readonly [T, string])[];
  readonly onChange: (value: T) => void;
}

/** A few options that are better seen at once than inside a list. */
export function Choice<T extends string>({ legend, value, options, onChange }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([option, text]) => (
        <label key={option}>
          <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
          {text}
        </label>
      ))}
    </fieldset>
  );
}
