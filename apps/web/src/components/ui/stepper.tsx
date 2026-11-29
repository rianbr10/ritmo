import { Minus, Plus } from "lucide-react";

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  error?: string;
}

export function Stepper({
  value,
  onChange,
  disabled = false,
  error,
}: StepperProps) {
  const buttonClass =
    "flex size-11 shrink-0 items-center justify-center rounded-md bg-surface text-foreground transition-colors duration-150 hover:bg-white/8 active:bg-white/12 disabled:text-disabled disabled:hover:bg-surface motion-reduce:transition-none";

  const hint =
    value === 1
      ? "Uma vez já conta."
      : value === 7
        ? "Todos os dias da semana."
        : "De 1 a 7 vezes por semana.";

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">
        Quantas vezes por semana?
      </span>

      <div
        role="group"
        aria-label="Frequência semanal"
        className="flex items-center gap-2"
      >
        <button
          type="button"
          className={buttonClass}
          disabled={disabled || value <= 1}
          onClick={() => onChange(value - 1)}
          aria-label="Diminuir frequência"
        >
          <Minus size={20} strokeWidth={1.5} />
        </button>

        <div
          className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-md border bg-[#111113] ${
            error ? "border-danger" : "border-border"
          }`}
        >
          <span
            aria-live="polite"
            className="text-lg font-semibold tabular-nums"
          >
            {value}
          </span>

          <span className="text-sm text-muted">
            x na semana
          </span>
        </div>

        <button
          type="button"
          className={buttonClass}
          disabled={disabled || value >= 7}
          onClick={() => onChange(value + 1)}
          aria-label="Aumentar frequência"
        >
          <Plus size={20} strokeWidth={1.5} />
        </button>
      </div>

      <p className={`text-xs ${error ? "text-danger" : "text-muted"}`}>
        {error || hint}
      </p>
    </div>
  );
}
