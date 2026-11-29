import { useId, useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FieldProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  invalid?: boolean;
}

export function Field({
  label,
  error,
  hint,
  invalid = false,
  disabled = false,
  type = "text",
  id,
  className = "",
  ...props
}: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const hasError = Boolean(error) || invalid;
  const messageId = `${inputId}-message`;

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className={`block text-sm leading-5 font-medium ${disabled ? "text-disabled" : "text-foreground"
          }`}
      >
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={
            isPassword && showPassword ? "text" : type
          }
          disabled={disabled}
          aria-invalid={hasError}
          aria-describedby={
            error || hint
              ? messageId
              : props["aria-describedby"]
          }
          className={[
            "h-11 w-full rounded-md border bg-[#111113]",
            "px-4 text-base leading-6 text-foreground",
            "placeholder:text-placeholder",
            "transition-colors duration-150",
            "focus:outline-none",
            "disabled:cursor-not-allowed disabled:text-disabled",
            "motion-reduce:transition-none",
            hasError
              ? "border-danger focus:border-danger"
              : "border-border hover:border-border-hover focus:border-primary-hover",
            isPassword ? "pr-12" : "",
            className,
          ].join(" ")}
        />

        {isPassword && (
          <button
            type="button"
            disabled={disabled}
            aria-label={
              showPassword ? "Ocultar senha" : "Mostrar senha"
            }
            onClick={() =>
              setShowPassword((current) => !current)
            }
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-muted hover:text-foreground disabled:text-disabled"
          >
            {showPassword ? (
              <EyeOff size={20} strokeWidth={1.5} />
            ) : (
              <Eye size={20} strokeWidth={1.5} />
            )}
          </button>
        )}
      </div>

      {(error || hint) && (
        <p
          id={messageId}
          className={`text-xs leading-4 ${error ? "text-danger" : "text-muted"
            }`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
