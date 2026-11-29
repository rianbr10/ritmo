import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface DialogProps {
  open: boolean;
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}

export function Dialog({
  open,
  title,
  description,
  children,
  onClose,
  busy = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-xl border border-border bg-[#111113] p-0 text-foreground shadow-xl backdrop:bg-black/60 md:inset-0 md:m-auto md:w-100 md:rounded-xl"
    >
      <div className="space-y-6 p-5 md:p-6">
        <div className="mx-auto h-1 w-10 rounded-full bg-border-hover md:hidden" />

        <h2 className="text-xl leading-7 font-semibold">
          {title}
        </h2>

        <p className="text-sm leading-6 text-muted">
          {description}
        </p>

        <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
          {children}
        </div>
      </div>
    </dialog>
  );
}
