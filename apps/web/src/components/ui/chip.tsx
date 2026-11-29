import { Check, Plus } from "lucide-react";

interface ChipProps {
  title: string;
  completed: number;
  target: number;
  completedToday?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function Chip({
  title,
  completed,
  target,
  completedToday = false,
  disabled = false,
  onClick,
}: ChipProps) {
  const done = completed >= target;

  const unavailable =
    disabled || completedToday || done;

  const Icon =
    done || completedToday ? Check : Plus;

  const stateClasses = done
    ? "border-solid border-transparent bg-surface text-primary"
    : completedToday
      ? "border-solid border-border bg-transparent text-muted"
      : disabled
        ? "border-dashed border-border bg-[#111113] text-disabled"
        : "border-dashed border-border bg-[#111113] text-foreground hover:border-border-hover hover:bg-surface active:bg-[#202024]";

  return (
    <button
      type="button"
      title={title}
      disabled={unavailable}
      onClick={onClick}
      aria-label={`${title}, ${completed} de ${target} vezes nesta semana`}
      className={[
        "inline-flex h-9 max-w-full items-center gap-2",
        "rounded-full border px-3",
        "text-sm leading-5",
        "transition-colors duration-150",
        "motion-reduce:transition-none",
        "disabled:cursor-default",
        stateClasses,
      ].join(" ")}
    >
      <Icon
        size={16}
        strokeWidth={1.5}
        className={[
          "shrink-0",
          done ? "text-primary" : "text-muted",
        ].join(" ")}
      />

      <span
        className={[
          "min-w-0 max-w-50 truncate",
          done ? "text-muted" : "",
        ].join(" ")}
      >
        {title}
      </span>

      <span
        className={[
          "shrink-0 text-xs leading-4 tabular-nums",
          done ? "text-primary" : "text-muted",
        ].join(" ")}
      >
        {completed}/{target}
      </span>
    </button>
  );
}