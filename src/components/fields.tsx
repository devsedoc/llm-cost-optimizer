import { useId, useState, type ReactNode } from "react";

const CONTROL =
  "mt-2 block h-11 w-full rounded-lg border border-line-strong bg-field px-3 text-base aria-invalid:border-danger";

interface NumberFieldProps {
  label: string;
  hint?: string;
  unit?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function NumberField({ label, hint, unit, value, error, onChange }: NumberFieldProps) {
  const id = useId();
  // Don't complain about an empty field the person hasn't reached yet.
  const [visited, setVisited] = useState(false);
  const shownError = visited || value !== "" ? error : undefined;

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`${CONTROL} tabular-nums ${unit ? "pr-9" : ""}`}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={shownError || hint ? `${id}-note` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => setVisited(true)}
        />
        {unit && (
          <span aria-hidden className="absolute inset-y-0 right-3 flex items-center text-muted">
            {unit}
          </span>
        )}
      </div>
      {(shownError || hint) && (
        <p id={`${id}-note`} className={`mt-2 text-sm ${shownError ? "text-danger" : "text-muted"}`}>
          {shownError ?? hint}
        </p>
      )}
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

export function SelectField({ label, value, onChange, children }: SelectFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={`${CONTROL} appearance-none pr-10`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 fill-none stroke-muted stroke-[1.5]"
        >
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
