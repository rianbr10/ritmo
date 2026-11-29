import { Pencil, Trash2 } from "lucide-react";

import { IconButton } from "./icon-button";

interface GoalRowProps {
  title: string;
  completed: number;
  target: number;
  disabled?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

export function GoalRow({
  title,
  completed,
  target,
  disabled = false,
  onEdit,
  onDelete,
}: GoalRowProps) {
  const done = completed >= target;

  return (
    <div className="flex min-w-0 items-center justify-between gap-4 border-b border-surface py-3">
      <div className="min-w-0 flex-1 space-y-1">
        <h3
          title={title}
          className="truncate text-base leading-6 font-medium text-foreground"
        >
          {title}
        </h3>

        <p className="text-sm leading-5 text-muted">
          {completed} de {target}
          {done
            ? " · semana fechada"
            : " vezes nesta semana"}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <IconButton
          label={`Editar ${title}`}
          icon={
            <Pencil size={20} strokeWidth={1.5} />
          }
          disabled={disabled}
          onClick={onEdit}
        />

        <IconButton
          label={`Excluir ${title}`}
          icon={
            <Trash2 size={20} strokeWidth={1.5} />
          }
          disabled={disabled}
          onClick={onDelete}
        />
      </div>
    </div>
  );
}