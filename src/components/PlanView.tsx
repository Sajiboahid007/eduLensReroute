import { sumHours } from '../lib/updatePlan';
import type { PlanChange, PlanResult, Step } from '../types';
import { Card } from './Card';
import { RemovedStepCard } from './RemovedStepCard';
import { StepCard } from './StepCard';

interface PlanViewProps {
  plan: readonly Step[];
  result: PlanResult | null;
  lastUpdate: string | null;
  weeklyHours: number;
  pinnedIds: readonly string[];
  busy: boolean;
  onTogglePin: (id: string) => void;
  onSkip: (step: Step) => void;
  onReset: () => void;
}

export function PlanView(props: PlanViewProps) {
  const { plan, result, lastUpdate, weeklyHours, pinnedIds, busy, onTogglePin, onSkip, onReset } = props;
  const usedHours = sumHours(plan);
  const canReset = result !== null || pinnedIds.length > 0;

  function renderStep(step: Step, change?: PlanChange) {
    const badge = change === undefined ? null : change.kind === 'replaced' ? 'new' : change.kind === 'added' ? 'added' : 'kept';
    return (
      <StepCard
        step={step}
        badge={badge}
        previous={change?.kind === 'replaced' ? change.previous : undefined}
        reason={change?.reason}
        pinned={pinnedIds.includes(step.id)}
        disabled={busy}
        onTogglePin={() => onTogglePin(step.id)}
        onSkip={() => onSkip(step)}
      />
    );
  }

  return (
    <Card
      id="plan"
      title={result === null ? 'Your next steps' : 'Your updated plan'}
      aside={
        <span className={`text-sm ${usedHours > weeklyHours ? 'font-semibold text-amber-700' : 'text-slate-500'}`}>
          {usedHours} of {weeklyHours} h a week used
        </span>
      }
    >
      <p aria-live="polite" className="mb-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 break-words">
        {busy ? 'Updating your plan\u2026' : summary(result, lastUpdate)}
      </p>

      {!busy && (
        <p className="mb-3 text-xs text-slate-500">
          {result === null
            ? 'Pin a step to keep it through every update. Skip a step to get another suggestion.'
            : 'New and Added steps have a green border, Removed steps a dashed red one. Each one says why it changed. Pin what you want to keep, skip what you don\u2019t, or report another change.'}
        </p>
      )}

      {!busy && result !== null && result.warnings.length > 0 && (
        <ul className="mb-3 space-y-2">
          {result.warnings.map((warning) => (
            <li key={warning} className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <span className="font-semibold">Warning:</span> {warning}
            </li>
          ))}
        </ul>
      )}

      <div aria-busy={busy} className={`space-y-3 ${busy ? 'animate-pulse opacity-50' : ''}`}>
        {result === null
          ? plan.map((step) => <div key={step.id}>{renderStep(step)}</div>)
          : result.changes.map((change) =>
              change.kind === 'removed' ? (
                <RemovedStepCard key={`removed-${change.previous.id}`} previous={change.previous} reason={change.reason} />
              ) : (
                <div key={change.step.id}>{renderStep(change.step, change)}</div>
              ),
            )}

        {plan.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
            <p className="font-medium text-slate-900">No steps left to suggest.</p>
            <p className="mt-1 text-sm text-slate-500">
              You skipped every step that fits. Reset to start again, or try more study hours.
            </p>
          </div>
        )}
      </div>

      {canReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Reset to the starting plan
        </button>
      )}
    </Card>
  );
}

function summary(result: PlanResult | null, lastUpdate: string | null): string {
  if (result === null) {
    return 'This is your starting plan. Tell us what changed in your life to update it.';
  }
  const after = lastUpdate !== null ? `After \u201c${lastUpdate}\u201d: ` : '';
  if (result.outcome === 'all-pinned') {
    return `${after}all your steps are pinned, so they stay. Unpin a step to let the plan change.`;
  }
  if (result.outcome === 'unchanged') {
    return `${after}your plan still fits. Nothing changed.`;
  }
  const changed = result.changes.filter((change) => change.kind !== 'kept').length;
  const kept = result.changes.length - changed;
  return `${after}${plural(changed, 'step')} changed, ${kept} kept.`;
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
