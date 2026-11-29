import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";

interface DrawerProps {
  open: boolean;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
  onClose: () => void;
  busy?: boolean;
}

export function Drawer({
  open,
  title,
  description,
  children,
  footer,
  onClose,
  busy = false,
}: DrawerProps) {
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
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none rounded-t-xl border border-border bg-[#111113] p-0 text-foreground shadow-xl backdrop:bg-black/60 md:inset-y-0 md:right-0 md:left-auto md:h-dvh md:max-h-none md:w-100 md:rounded-none"
    >
      <div className="flex max-h-[90dvh] flex-col md:h-full md:max-h-none">
        <header className="shrink-0 p-5 md:p-8">
          <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-border-hover md:hidden" />

          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl leading-7 font-semibold">
              {title}
            </h2>

            <button
              type="button"
              aria-label="Fechar"
              onClick={onClose}
              disabled={busy}
              className="rounded-sm text-muted hover:text-foreground disabled:text-disabled"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>

          <p className="mt-2 text-sm leading-5 text-muted">
            {description}
          </p>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 pb-6 md:px-8">
          {children}
        </div>

        <footer className="flex shrink-0 gap-3 p-5 md:p-8">
          {footer}
        </footer>
      </div>
    </dialog>
  );
}
