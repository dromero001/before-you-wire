import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from './App.tsx';
import { MT103, pacs008, UETR } from './messages/samples.ts';

beforeEach(() => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const region = (name: string) => within(screen.getByRole('region', { name }));
const titles = () => region('What we see').getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
const click = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const choose = (name: string) => userEvent.click(screen.getByRole('radio', { name }));
const select = (name: RegExp | string, option: string) => userEvent.selectOptions(screen.getByLabelText(name), option);

function paste(message: string) {
  fireEvent.change(screen.getByLabelText('Paste the whole message'), { target: { value: message } });
}

it('opens with the case of Istanbul and says what was wrong with it', () => {
  render(<App />);
  expect(titles().slice(0, 2)).toEqual(['TRY will arrive at an account in EUR', 'It would arrive on the very day: Monday 28 December']);
  const days = region('The days that count').getAllByRole('listitem').map((day) => day.textContent);
  expect(days).toHaveLength(7);
  expect(days[3]).toContain('Christmas (Euro system)');
  expect(days[6]).toContain('Working day 3Arrives');
});

it('choosing the right currency solves it', async () => {
  render(<App />);
  await select('Currency that will arrive', 'EUR');
  expect(titles()).toContain('The currency matches: EUR');
  expect(titles().join()).not.toContain('TRY');
  expect(screen.getByText(/looking at an invented example\./)).toBeTruthy(); // the dates are still the invented ones
});

it('a blank case supposes nothing: today, and an account whose currency nobody has said', async () => {
  vi.useFakeTimers({ now: new Date(2027, 1, 3, 23, 30), toFake: ['Date'] });
  render(<App />);
  await click('Start with my case');
  expect((screen.getByLabelText('Day you send it') as HTMLInputElement).value).toBe('2027-02-03');
  expect((screen.getByLabelText('IBAN of the payee') as HTMLInputElement).value).toBe('');
  expect(titles()).toEqual(['Ask which currency the account is in', 'Less money can arrive']);
  expect(screen.queryByText(/invented example\./)).toBeNull();
});

it('without a day it asks for it and promises nothing', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Day you send it'), { target: { value: '' } });
  expect(screen.getByText('Choose a day.')).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'What we see' })).toBeNull();
});

it.each(['20261-12-22', '0000-00-00'])('the day %s, which does not exist, is asked for again instead of breaking the page', async (day) => {
  render(<App />);
  // jsdom, unlike Chrome, does not let a date input hold it
  const set = (label: string) => {
    const input = screen.getByLabelText(label);
    Object.defineProperty(input, 'value', { configurable: true, get: () => day, set: () => {} });
    fireEvent.input(input);
  };
  set('It has to be there by');
  expect(screen.getByText('Choose a day.')).toBeTruthy();
  await choose('I have already sent it');
  set('Day you sent it');
  expect(screen.getByText('Choose a day.')).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'What we see' })).toBeNull();
});

it('finds the mistake with the four figures of a receipt', async () => {
  render(<App />);
  await choose('I have already sent it');
  expect(titles()).toEqual(['TRY will arrive at an account in EUR', 'You sent 8,500.00 EUR and 416,500.00 TRY travels', 'It is still in time: 2 working days have gone by, out of 3']);
  expect(screen.queryByRole('region', { name: 'The payment, in plain words' })).toBeNull();
});

it('an amount it does not understand is not used', async () => {
  render(<App />);
  await choose('I have already sent it');
  fireEvent.change(screen.getByLabelText('Amount that arrives'), { target: { value: '1.2.3' } });
  expect(screen.getByText(/Write an amount/)).toBeTruthy();
  expect(screen.queryByRole('region', { name: 'What we see' })).toBeNull();
});

it.each([
  ['pacs.008', pacs008()],
  ['MT103', MT103],
])('explains a %s and fills in what the message already says', async (format, message) => {
  render(<App />);
  await click('Start with my case');
  await choose('I have already sent it');
  await choose('The message between banks (pacs.008 or MT103)');
  await select('Country it goes to', 'GB');
  paste(message);
  expect((screen.getByLabelText('Country it goes to') as HTMLSelectElement).value).toBe('TR');
  // the value date can be days after the order: only the person knows when they sent it
  expect((screen.getByLabelText('Day you sent it') as HTMLInputElement).value).toBe('');
  fireEvent.change(screen.getByLabelText('Day you sent it'), { target: { value: '2026-12-21' } });
  paste(`${message}
`);
  expect((screen.getByLabelText('Day you sent it') as HTMLInputElement).value).toBe('2026-12-21');
  const summary = region('The payment, in plain words');
  for (const text of [format, '1 EUR = 49 TRY', 'ORNEK HASTANESI', 'Shared (SHA)', UETR]) expect(summary.getByText(text)).toBeTruthy();
  await select(/Currency of the payee/, 'EUR');
  expect(titles()[0]).toBe('TRY will arrive at an account in EUR');
  expect(region('What we see').getByText(format === 'MT103' ? /field 32A/ : /IntrBkSttlmAmt/)).toBeTruthy();
});

it('a message of their own is not judged with the invented data of the example', async () => {
  vi.useFakeTimers({ now: new Date(2027, 0, 20, 12), toFake: ['Date'] });
  render(<App />);
  await choose('I have already sent it');
  await choose('The message between banks (pacs.008 or MT103)');
  paste(MT103.replace('416500,00', '400000,00')); // the example, touched up: still the example
  expect((screen.getByLabelText('Today') as HTMLInputElement).value).toBe('2026-12-27');
  paste(MT103.replace(UETR, 'a0b1c2d3-1f7f-49de-aed0-16487c27b42d'));
  expect((screen.getByLabelText('Today') as HTMLInputElement).value).toBe('2027-01-20');
  expect((screen.getByLabelText(/Currency of the payee/) as HTMLSelectElement).value).toBe('unknown');
  expect((screen.getByLabelText('Day you sent it') as HTMLInputElement).value).toBe('');
});

it('the letters know the currency of the account when only the message says it', async () => {
  render(<App />);
  await click('Start with my case');
  await choose('I have already sent it');
  await choose('The message between banks (pacs.008 or MT103)');
  paste(pacs008({ account: '<Ccy>EUR</Ccy>' }));
  fireEvent.change(screen.getByLabelText('Day you sent it'), { target: { value: '2026-12-22' } });
  expect(titles()).toContain('TRY will arrive at an account in EUR');
  expect(region('Messages ready to copy').getByText(/account is in EUR, so the currency does not match/)).toBeTruthy();
});

it('says why it cannot read a message, in the language of the page', async () => {
  render(<App />);
  await choose('I have already sent it');
  await choose('The message between banks (pacs.008 or MT103)');
  paste(MT103.replace(/:32A:.*\n/, ''));
  expect(screen.getByText('The 32A field is missing. Paste the whole message.')).toBeTruthy();
  expect(screen.getByLabelText('Paste the whole message').getAttribute('aria-invalid')).toBe('true');
  await select('Language', 'es');
  expect(screen.getByText('Falta el campo 32A. Pega el mensaje entero.')).toBeTruthy();
  expect(document.documentElement.lang).toBe('es');
});

it('copies the message for the payee in Turkish, and stops saying so when the text changes', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('radio', { name: 'I have already sent it' }));
  const letter = within(screen.getByRole('heading', { name: 'To the payee' }).closest('article') as HTMLElement);
  await user.selectOptions(letter.getByLabelText('Language of the message'), 'tr');
  await user.click(letter.getByRole('button', { name: /^Copy/ }));
  expect(await navigator.clipboard.readText()).toContain('Hesabınızın para birimi EUR');
  expect(letter.getByRole('status').textContent).toBe('Copied');
  await user.selectOptions(letter.getByLabelText('Language of the message'), 'en');
  expect(letter.getByRole('status').textContent).toBe('');
});

it('says so when the browser does not let it copy', async () => {
  const user = userEvent.setup();
  render(<App />);
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('no'));
  await user.click(screen.getByRole('button', { name: /^Copy/ }));
  expect(await screen.findByText(/Select the text and copy it by hand/)).toBeTruthy();
});

it.each(['The hospital in Istanbul', 'One that goes well', 'Money lost on the way'])('the example «%s» works in both views', async (name) => {
  render(<App />);
  await click(name);
  const before = titles();
  expect(screen.getByRole('button', { name }).getAttribute('aria-pressed')).toBe('true');
  await choose('I have already sent it');
  if (name === 'One that goes well') expect(region('What we see').queryByText(/^(Stop|Watch out)$/)).toBeNull();
  if (name === 'Money lost on the way') {
    expect(before).toContain('Less money will arrive');
    expect(titles()).toEqual(['It is late: it should have arrived on Friday 27 November', '37.50 USD less than you sent arrives', 'The currency matches: USD']);
  }
});
