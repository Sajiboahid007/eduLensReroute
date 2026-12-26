import { HOUR_OPTIONS } from '../data/topics';

interface HoursPickerProps {
  value: number;
  disabled: boolean;
  onChange: (hours: number) => void;
}

export function HoursPicker({ value, disabled, onChange }: HoursPickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">Study hours per week</legend>
      <div className="grid grid-cols-6 gap-1.5">
        {HOUR_OPTIONS.map((hours) => {
          const selected = hours === value;
          return (
            <button
              key={hours}
              type="button"
              aria-pressed={selected}
              aria-label={`${hours} hours a week`}
              disabled={disabled}
              onClick={() => onChange(hours)}
              className={`rounded-lg border py-2 text-sm font-medium disabled:opacity-50 ${
                selected
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {hours}h
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
