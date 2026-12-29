import { useEffect, useState } from 'react';
import { After, withMessage } from './After.tsx';
import { Before } from './Before.tsx';
import { type CalendarId, CALENDARS } from './calendars/holidays.ts';
import { blankCase, type Case, EXAMPLES, type ExampleName, localToday } from './examples.ts';
import { Choice, SelectField } from './fields.tsx';
import { LanguageContext, useSpeech } from './language.ts';
import { type Language, TEXTS } from './texts.ts';

const LAST_YEAR = Math.max(...Object.values(CALENDARS).map(({ to }) => to));
/** The calendars whose official list for the last years has not been published yet. */
const SHORTER = (Object.keys(CALENDARS) as readonly CalendarId[]).filter((id) => CALENDARS[id].to < LAST_YEAR);
const NAMES = Object.keys(EXAMPLES) as readonly ExampleName[];

export function App() {
  const [language, setLanguage] = useState<Language>(() => (navigator.language.startsWith('es') ? 'es' : 'en'));
  useEffect(() => {
    document.documentElement.lang = language; // what a screen reader uses to read the title
  }, [language]);
  return (
    <LanguageContext value={language}>
      <title>{`Before You Wire · ${TEXTS[language].title}`}</title>
      <div lang={language}>
        <Page onLanguage={setLanguage} />
      </div>
    </LanguageContext>
  );
}

function Page({ onLanguage }: { readonly onLanguage: (language: Language) => void }) {
  const { language, t } = useSpeech();
  const [view, setView] = useState<'before' | 'after'>('before');
  const [data, setData] = useState<Case>(EXAMPLES.istanbul);
  const example = NAMES.find((name) => EXAMPLES[name] === data);

  return (
    <>
      <header>
        <div>
          <p className="brand">Before You Wire</p>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <SelectField
          label={t.language}
          value={language}
          options={[
            ['es', 'Español'],
            ['en', 'English'],
          ]}
          onChange={onLanguage}
        />
      </header>

      <main>
        <p className="notice">
          <strong>{t.notTracking}</strong>
        </p>
        <section aria-labelledby="examples" className="card">
          <h2 id="examples">{t.examples}</h2>
          {data.invented && <p className="help">{t.exampleInUse}</p>}
          <div className="buttons">
            {NAMES.map((name) => (
              <button key={name} type="button" className="quiet" aria-pressed={name === example} onClick={() => setData(EXAMPLES[name])}>
                {t.exampleNames[name]}
              </button>
            ))}
            <button type="button" onClick={() => setData(blankCase(localToday()))}>
              {t.blank}
            </button>
          </div>
        </section>
        <Choice
          legend={t.view}
          value={view}
          options={[
            ['before', t.before],
            ['after', t.after],
          ]}
          onChange={setView}
        />
        {view === 'before' ? (
          <Before form={data.before} onChange={(before) => setData({ ...data, before })} />
        ) : (
          <After
            form={data.after}
            onChange={(after) => setData({ ...data, after })}
            onOwnMessage={(message) => {
              const own = data.invented ? blankCase(localToday()) : data;
              setData({ ...own, after: withMessage({ ...own.after, how: 'paste' }, message) });
            }}
          />
        )}
      </main>

      <footer>
        <p>{t.limits}</p>
        <p>{t.years(CALENDARS.euro.from, LAST_YEAR, SHORTER.map((id) => t.until(t.calendars[id], CALENDARS[id].to)))}</p>
      </footer>
    </>
  );
}
