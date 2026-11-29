import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: ReactNode;
}

export function IconButton({
  label,
  icon,
  className = "",
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type="button"
      aria-label={label}
      title={label}
      className={[
        "inline-flex size-11 shrink-0 items-center justify-center",
        "rounded-md bg-surface text-foreground",
        "transition-colors duration-150",
        "hover:bg-white/8 active:bg-white/12",
        "disabled:text-disabled disabled:hover:bg-surface",
        "motion-reduce:transition-none",
        className,
      ].join(" ")}
    >
      {icon}
    </button>
  );
}
