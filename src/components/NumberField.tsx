import { useId } from 'react';
import { formatNumberInput, parseInputNumber, round2 } from '../lib/costing';

type NumberFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  step?: number;
  unit?: string;
  hint?: string;
  testId?: string;
};

function sanitizeNumeric(raw: string): string {
  let next = raw.replace(/[^\d.]/g, '');
  const firstDot = next.indexOf('.');
  if (firstDot !== -1) {
    next = `${next.slice(0, firstDot + 1)}${next.slice(firstDot + 1).replace(/\./g, '').slice(0, 2)}`;
  }
  if (next.startsWith('.')) next = `0${next}`;
  return next.slice(0, 10);
}

export function NumberField({ label, value, onChange, step = 1, unit, hint, testId }: NumberFieldProps) {
  const id = useId();
  const numeric = parseInputNumber(value);

  const nudge = (direction: 1 | -1) => {
    const next = Math.max(0, round2(numeric + direction * step));
    onChange(formatNumberInput(next));
  };

  return (
    <div className="num-field">
      <div className="num-field-head">
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
        {hint ? <span className="field-hint">{hint}</span> : null}
      </div>
      <div className="num-control">
        <button
          type="button"
          className="step-btn"
          onClick={() => nudge(-1)}
          disabled={numeric <= 0}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <div className="num-input-wrap">
          <input
            id={id}
            data-testid={testId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="done"
            value={value}
            placeholder="0"
            onChange={(event) => onChange(sanitizeNumeric(event.target.value))}
            onFocus={(event) => event.currentTarget.select()}
          />
          {unit ? <span className="num-unit">{unit}</span> : null}
        </div>
        <button
          type="button"
          className="step-btn"
          onClick={() => nudge(1)}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}
