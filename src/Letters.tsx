import { useState } from 'react';
import { SelectField } from './fields.tsx';
import { useSpeech } from './language.ts';
import type { LetterLanguage } from './letters/letters.ts';

interface Props<T extends LetterLanguage> {
  readonly title: string;
  readonly languages: readonly T[];
  readonly write: (language: T) => string;
}

/** One message, in the language of whoever reads it, with a button that copies it. */
export function Letter<T extends LetterLanguage>({ title, languages, write }: Props<T>) {
  const { t, language } = useSpeech();
  const [chosen, setChosen] = useState<T | null>(null);
  const [copied, setCopied] = useState<{ readonly text: string; readonly done: boolean } | null>(null);
  const [first] = languages;
  const current = chosen ?? languages.find((option) => option === language) ?? first;
  if (current === undefined) return null;
  const text = write(current);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied({ text, done: true });
    } catch {
      setCopied({ text, done: false });
    }
  }

  return (
    <article className="letter">
      <h3>{title}</h3>
      <SelectField label={t.inLanguage} value={current} options={languages.map((option) => [option, t.languageNames[option]])} onChange={setChosen} />
      <p className="text" lang={current}>
        {text}
      </p>
      <button type="button" className="quiet" aria-label={`${t.copyText}: ${title}`} onClick={() => void copy()}>
        {t.copyText}
      </button>
      {/* only about the text on screen: after a change, what was copied is another one */}
      <p role="status" className="help">
        {copied?.text === text ? (copied.done ? t.copied : t.notCopied) : ''}
      </p>
    </article>
  );
}
