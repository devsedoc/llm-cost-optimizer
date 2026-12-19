import { useId, useState, type ReactNode } from "react";

const CONTROL =
  "mt-2 block h-11 w-full rounded-lg border border-line-strong bg-field px-3 text-base aria-invalid:border-danger";

/** Marks a value the AI chose because the description didn't give one. */
function GuessMark({ id }: { id: string }) {
  return (
    <span id={id} className="text-sm text-accent">
      Guess, please check
    </span>
  );
}

interface NumberFieldProps {
  label: string;
  hint?: string;
  unit?: string;
  value: string;
  error?: string;
  guessed?: boolean;
  onChange: (value: string) => void;
}

export function NumberField({ label, hint, unit, value, error, guessed, onChange }: NumberFieldProps) {
  const id = useId();
  // Don't complain about an empty field the person hasn't reached yet.
  const [visited, setVisited] = useState(false);
  const shownError = visited || value !== "" ? error : undefined;
  const describedBy = [guessed && `${id}-guess`, (shownError || hint) && `${id}-note`]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {guessed && <GuessMark id={`${id}-guess`} />}
      </div>
      <div className="relative">
        <input
          id={id}
          className={`${CONTROL} tabular-nums ${unit ? "pr-9" : ""}`}
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={describedBy || undefined}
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
  guessed?: boolean;
  onChange: (value: string) => void;
  children: ReactNode;
}

export function SelectField({ label, value, guessed, onChange, children }: SelectFieldProps) {
  const id = useId();
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {guessed && <GuessMark id={`${id}-guess`} />}
      </div>
      <div className="relative">
        <select
          id={id}
          className={`${CONTROL} appearance-none pr-10`}
          value={value}
          aria-describedby={guessed ? `${id}-guess` : undefined}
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
