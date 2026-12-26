import { SCENARIOS } from '../data/scenarios';
import type { Scenario } from '../types';

interface ScenarioButtonsProps {
  selectedId: string | null;
  disabled: boolean;
  onSelect: (scenario: Scenario) => void;
}

export function ScenarioButtons({ selectedId, disabled, onSelect }: ScenarioButtonsProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">What happened?</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {SCENARIOS.map((scenario) => {
          const selected = scenario.id === selectedId;
          return (
            <button
              key={scenario.id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onSelect(scenario)}
              className={`flex items-start gap-2 rounded-xl border p-3 text-left text-sm transition-colors disabled:opacity-50 ${
                selected
                  ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span aria-hidden="true" className="text-lg leading-none">
                {scenario.icon}
              </span>
              <span>
                <span className="block font-medium text-slate-900">{scenario.label}</span>
                <span className="block text-slate-500">{scenario.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
