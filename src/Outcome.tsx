import type { Finding } from './domain/advice.ts';
import type { Day } from './domain/day.ts';
import { type Calendar, isMissing, waitFor, type WaitingDay } from './domain/workingDays.ts';
import type { CalendarId, Holiday } from './calendars/holidays.ts';
import { useSpeech } from './language.ts';
import { explain, type Origin } from './texts.ts';

/** What has been found, worst first. The level is written, not only coloured. */
export function Findings({ findings, origin }: { readonly findings: readonly Finding[]; readonly origin: Origin }) {
  const speech = useSpeech();
  const { t, language } = speech;
  return (
    <section aria-labelledby="result" className="card">
      <h2 id="result">{t.result}</h2>
      <p role="status" className="hidden">
        {(['stop', 'watch', 'fine'] as const).map((level) => `${t.levels[level]}: ${findings.filter((finding) => finding.level === level).length}`).join(', ')}
      </p>
      <ul className="findings">
        {findings.map((finding) => {
          const { title, detail } = explain(finding, language, speech, origin);
          return (
            <li key={finding.kind} className={finding.level}>
              <span className="level">{t.levels[finding.level]}</span>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DayBox({ day, sent, start, arrival }: { readonly day: WaitingDay; readonly sent: Day; readonly start: Day; readonly arrival: Day }) {
  const { t, shortDay } = useSpeech();
  const lines = [
    day.day === sent && t.sentHere,
    day.day === start && start !== sent && t.startsHere,
    day.count !== null && day.count > 0 && t.dayNumber(day.count),
    day.day === arrival && t.arrivesHere,
    day.weekend && t.weekend,
    // the names come from the calendars of this page, whose holidays all have a text
    ...day.closed.map(({ calendar, holiday }) => `${t.holidays[holiday as Holiday]} (${t.calendars[calendar as CalendarId]})`),
  ].filter((line) => line !== false);
  return (
    <li className={day.day === arrival ? 'arrival' : day.count === null ? 'closed' : 'open'}>
      <strong>{shortDay(day.day)}</strong>
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </li>
  );
}

interface WaitProps {
  readonly sent: Day;
  readonly workingDays: number;
  readonly calendars: readonly Calendar[];
}

/** Every day from the one it is sent to the one it arrives, and why some do not count. */
export function WaitDays({ sent, workingDays, calendars }: WaitProps) {
  const { t } = useSpeech();
  const wait = waitFor(sent, workingDays, calendars);
  if (isMissing(wait)) return null; // the findings already say it
  return (
    <section aria-labelledby="calendar" className="card">
      <h2 id="calendar">{t.calendar}</h2>
      <p className="help">{t.calendarHelp}</p>
      <ol className="days">
        {wait.days.map((day) => (
          <DayBox key={day.day} day={day} sent={sent} start={wait.start} arrival={wait.arrival} />
        ))}
      </ol>
    </section>
  );
}
