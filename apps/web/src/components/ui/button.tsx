import type { ButtonHTMLAttributes, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "outline"
  | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-background hover:bg-primary-hover active:bg-primary-pressed",
  secondary:
    "bg-surface text-foreground hover:bg-white/8 active:bg-white/12",
  ghost:
    "bg-transparent text-muted hover:bg-white/4 active:bg-white/12",
  outline:
    "border border-border bg-transparent text-foreground hover:border-border-hover",
  danger:
    "bg-danger text-background hover:brightness-110 active:brightness-90",
};

export function Button({
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={[
        "inline-flex min-h-11 items-center justify-center gap-2",
        "rounded-md px-4 py-3 text-sm font-medium",
        "transition-colors duration-150 motion-reduce:transition-none",
        variants[variant],
        disabled
          ? "disabled:pointer-events-none disabled:border-transparent disabled:bg-surface disabled:text-disabled"
          : "",
        loading ? "cursor-wait" : "",
        className,
      ].join(" ")}
    >
      {loading ? (
        <LoaderCircle
          size={16}
          strokeWidth={1.5}
          className="animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      ) : (
        icon
      )}

      {children}
    </button>
  );
}