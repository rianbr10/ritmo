interface ProgressProps {
  completed: number;
  total: number;
}

export function Progress({
  completed,
  total,
}: ProgressProps) {
  const percentage =
    total > 0
      ? Math.min(100, Math.round((completed / total) * 100))
      : 0;

  return (
    <div className="space-y-3">
      <div
        role="progressbar"
        aria-label="Progresso semanal"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="h-2 w-full overflow-hidden rounded-full bg-surface"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-250 motion-reduce:transition-none"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-start justify-between gap-3 text-sm leading-5">
        <p className="text-muted">
          Você completou {completed} de {total} vezes nesta semana.
        </p>

        <span className="shrink-0 font-medium tabular-nums text-foreground">
          {percentage}%
        </span>
      </div>
    </div>
  );
}