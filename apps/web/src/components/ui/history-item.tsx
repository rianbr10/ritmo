import { CircleCheck } from "lucide-react";

interface HistoryItemProps {
  title: string;
  time: string;
  disabled?: boolean;
  onUndo: () => void;
}

export function HistoryItem({
  title,
  time,
  disabled = false,
  onUndo,
}: HistoryItemProps) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm leading-5">
      <CircleCheck
        size={16}
        strokeWidth={1.5}
        className="shrink-0 text-primary"
      />

      <div className="flex min-w-0 flex-1 items-center gap-1 md:flex-initial">
        <span className="hidden shrink-0 text-muted md:inline">
          Você completou
        </span>

        <span
          title={title}
          className="min-w-0 truncate text-base text-foreground md:max-w-42.5 md:text-sm"
        >
          {title}
        </span>
      </div>

      <span className="shrink-0 text-muted tabular-nums">
        <span className="hidden md:inline">
          às{" "}
        </span>

        {time}
      </span>

      <button
        type="button"
        disabled={disabled}
        onClick={onUndo}
        aria-label={`Desfazer conclusão de ${title}`}
        className="ml-1 shrink-0 text-xs leading-4 text-muted underline underline-offset-2 hover:text-foreground disabled:cursor-default disabled:text-disabled"
      >
        Desfazer
      </button>
    </div>
  );
}