import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

interface BannerProps {
  variant?: "info" | "error" | "success";
  children: ReactNode;
}

const variants = {
  info: {
    icon: Info,
    background: "bg-surface",
    color: "text-muted",
  },
  error: {
    icon: CircleAlert,
    background: "bg-danger/12",
    color: "text-danger",
  },
  success: {
    icon: CircleCheck,
    background: "bg-primary/12",
    color: "text-primary",
  },
};

export function Banner({
  variant = "info",
  children,
}: BannerProps) {
  const { icon: Icon, background, color } = variants[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-md p-4 ${background}`}
    >
      <Icon
        size={20}
        strokeWidth={1.5}
        className={`mt-0.5 shrink-0 ${color}`}
        aria-hidden="true"
      />

      <div className="text-sm leading-5">
        {children}
      </div>
    </div>
  );
}
