import type { Step } from '../types';

interface RemovedStepCardProps {
  previous: Step;
  reason: string;
}

export function RemovedStepCard({ previous, reason }: RemovedStepCardProps) {
  return (
    <article className="rounded-xl border border-dashed border-rose-300 bg-rose-50/60 p-4">
      <span className="mb-2 inline-block rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
        Removed
      </span>
      <h3 className="font-semibold text-slate-500">
        <s>{previous.title}</s>
      </h3>
      <p className="mt-2 text-sm font-medium text-rose-900">
        <span className="font-semibold">Why:</span> {reason}
      </p>
    </article>
  );
}
