import { topicLabel } from '../lib/updatePlan';
import type { Step } from '../types';

export type StepBadge = 'new' | 'added' | 'kept' | null;

interface StepCardProps {
  step: Step;
  badge: StepBadge;
  previous?: Step;
  reason?: string;
  pinned: boolean;
  disabled: boolean;
  onTogglePin: () => void;
  onSkip: () => void;
}

const BADGE_TEXT: Record<Exclude<StepBadge, null>, string> = {
  new: 'New',
  added: 'Added',
  kept: 'Kept',
};

export function StepCard({ step, badge, previous, reason, pinned, disabled, onTogglePin, onSkip }: StepCardProps) {
  const changed = badge === 'new' || badge === 'added';

  return (
    <article
      className={`rounded-xl border p-4 ${
        changed ? 'border-l-4 border-emerald-500 bg-emerald-50/60' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs">
        {badge !== null && (
          <span
            className={`rounded-full px-2 py-0.5 font-semibold ${
              changed ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {BADGE_TEXT[badge]}
          </span>
        )}
        {pinned && <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">Pinned</span>}
        <span className="text-slate-500">
          {topicLabel(step.topic)} · {step.level} · {step.hoursPerWeek} h/week
        </span>
      </div>

      <h3 className="font-semibold text-slate-900">{step.title}</h3>
      {previous !== undefined && (
        <p className="mt-0.5 text-sm text-slate-500">
          Replaces: <s>{previous.title}</s>
        </p>
      )}
      <p className="mt-1 text-sm text-slate-600">{step.description}</p>
      <p className="mt-1 text-sm text-slate-600">
        <span className="font-medium">You will have:</span> {step.outcome}
      </p>

      {reason !== undefined && (
        <p className={`mt-2 text-sm ${changed ? 'font-medium text-emerald-900' : 'text-slate-500'}`}>
          <span className="font-semibold">Why:</span> {reason}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={pinned}
          disabled={disabled}
          onClick={onTogglePin}
          className={`rounded-lg border px-4 py-2 text-sm font-medium disabled:opacity-50 ${
            pinned ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
          }`}
        >
          {pinned ? 'Unpin' : 'Keep (pin)'}
        </button>
        <button
          type="button"
          disabled={disabled || pinned}
          title={pinned ? 'Unpin this step to skip it' : undefined}
          onClick={onSkip}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Skip
        </button>
      </div>
    </article>
  );
}
