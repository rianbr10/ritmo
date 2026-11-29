import { CircleAlert, CircleCheck, Info } from "lucide-react";

interface ToastProps {
  message: string;
  variant?: "success" | "error" | "info";
  actionLabel?: string;
  onAction?: () => void;
}

const variants = {
  success: {
    icon: CircleCheck,
    color: "text-primary",
  },
  error: {
    icon: CircleAlert,
    color: "text-danger",
  },
  info: {
    icon: Info,
    color: "text-muted",
  },
};

export function Toast({
  message,
  variant = "success",
  actionLabel,
  onAction,
}: ToastProps) {
  const { icon: Icon, color } = variants[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className="flex w-fit max-w-full items-center gap-3 rounded-md border border-border bg-[#202024] px-4 py-3 shadow-lg"
    >
      <Icon
        size={20}
        strokeWidth={1.5}
        className={`shrink-0 ${color}`}
        aria-hidden="true"
      />

      <p className="min-w-0 text-sm leading-5">
        {message}
      </p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-sm text-sm font-medium text-primary-hover transition-colors duration-150 hover:text-primary motion-reduce:transition-none"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
