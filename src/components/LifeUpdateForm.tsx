import { useState, type FormEvent } from 'react';
import { SCENARIOS } from '../data/scenarios';
import { MAX_WEEKLY_HOURS, MIN_WEEKLY_HOURS } from '../data/topics';
import { NOTE_MAX_LENGTH, parseNote } from '../lib/parseNote';
import { topicLabel } from '../lib/updatePlan';
import type { LifeUpdate, NoteMatch, Scenario, StudentProfile } from '../types';
import { Card } from './Card';
import { HoursPicker } from './HoursPicker';
import { ScenarioButtons } from './ScenarioButtons';

/** Example notes the student can click to fill the note box. */
const EXAMPLE_NOTES = ['I joined the school band', 'Only 4 hours this month', 'Started a Figma course'] as const;

interface LifeUpdateFormProps {
  profile: StudentProfile;
  busy: boolean;
  onSubmit: (update: LifeUpdate) => void;
}

export function LifeUpdateForm({ profile, busy, onSubmit }: LifeUpdateFormProps) {
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [hours, setHours] = useState(profile.weeklyHours);

  const scenario = SCENARIOS.find((item) => item.id === scenarioId);
  const match = parseNote(note);
  const noteTopic = match.kind === 'matched' ? match.topic : undefined;
  const noteHours = match.kind === 'matched' ? match.weeklyHours : undefined;
  const noteHoursValid =
    noteHours === undefined || (noteHours >= MIN_WEEKLY_HOURS && noteHours <= MAX_WEEKLY_HOURS);

  const hoursChanged = hours !== profile.weeklyHours;
  const hasInput = scenario !== undefined || match.kind !== 'empty' || hoursChanged;

  let error: string | null = null;
  if (match.kind === 'unknown' && scenario === undefined && !hoursChanged) {
    error = 'We could not find a topic or a number of hours in your note. Try words like \u201crobotics\u201d or \u201c4 hours\u201d, or pick a button above.';
  } else if (!noteHoursValid) {
    error = `Weekly hours must be between ${MIN_WEEKLY_HOURS} and ${MAX_WEEKLY_HOURS}.`;
  }
  const canSubmit = hasInput && error === null && !busy;

  function selectScenario(next: Scenario) {
    if (next.id === scenarioId) {
      setScenarioId(null);
      setHours(profile.weeklyHours);
      return;
    }
    setScenarioId(next.id);
    setHours(next.weeklyHours ?? profile.weeklyHours);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    const trimmed = note.trim();
    const label =
      [scenario?.label, match.kind === 'matched' ? trimmed : undefined].filter(Boolean).join(' · ') ||
      `Changed study time to ${hours} hours a week`;
    onSubmit({
      label,
      topic: noteTopic ?? scenario?.topic,
      weeklyHours: noteHours ?? hours,
    });
  }

  return (
    <Card id="update" title="Life update">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-950">
          <p className="font-semibold">How to update your plan</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            <li>Pick what happened, write a short note, or change your weekly hours. You can combine them.</li>
            <li>
              Press <span className="font-semibold">Update my plan</span>.
            </li>
            <li>See what changed and why, then pin the steps you want to keep or skip the ones you don&rsquo;t.</li>
          </ol>
        </div>

        <ScenarioButtons selectedId={scenarioId} disabled={busy} onSelect={selectScenario} />

        <div>
          <label htmlFor="note" className="mb-2 block text-sm font-medium text-slate-700">
            Or write a short note
          </label>
          <textarea
            id="note"
            rows={2}
            maxLength={NOTE_MAX_LENGTH}
            value={note}
            disabled={busy}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. I started a Figma course and have 8 hours a week"
            aria-describedby="note-help"
            className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm break-words focus:border-indigo-600 focus:outline-none disabled:opacity-50"
          />
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500">Try:</span>
            {EXAMPLE_NOTES.map((example) => (
              <button
                key={example}
                type="button"
                disabled={busy}
                onClick={() => setNote(example)}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
          <div id="note-help" className="mt-1 flex justify-between gap-3 text-xs text-slate-500">
            <NoteFeedback match={match} hasScenario={scenario !== undefined} />
            <span className="shrink-0">
              {note.length}/{NOTE_MAX_LENGTH}
            </span>
          </div>
        </div>

        <HoursPicker value={hours} disabled={busy} onChange={setHours} />
        {noteHours !== undefined && noteHoursValid && noteHours !== hours && (
          <p className="text-xs text-slate-500">Your note says {noteHours} hours, so that will be used.</p>
        )}

        {error !== null && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </p>
        )}
        {!hasInput && (
          <p className="text-sm text-slate-500">Pick what happened, write a note, or change your hours.</p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {busy ? 'Updating your plan\u2026' : 'Update my plan'}
        </button>
      </form>
    </Card>
  );
}

function NoteFeedback({ match, hasScenario }: { match: NoteMatch; hasScenario: boolean }) {
  if (match.kind === 'empty') return <span>We look for a topic and a number of hours.</span>;
  if (match.kind === 'unknown') {
    return <span>{hasScenario ? 'Note not understood, so only the button you picked is used.' : 'No topic or hours found yet.'}</span>;
  }
  const parts = [
    match.topic !== undefined ? topicLabel(match.topic) : undefined,
    match.weeklyHours !== undefined ? `${match.weeklyHours} h a week` : undefined,
  ].filter(Boolean);
  return <span className="text-emerald-700">Understood: {parts.join(' · ')}</span>;
}
