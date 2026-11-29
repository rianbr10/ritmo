import { Logo } from "./logo";

export function EmptyIllustration() {
  return (
    <div
      className="relative size-50 shrink-0"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        className="size-full"
      >
        <circle
          cx="100"
          cy="100"
          r="83"
          stroke="var(--color-border)"
          strokeWidth="1.5"
          strokeDasharray="2 7"
        />

        <circle
          cx="100"
          cy="100"
          r="47.5"
          stroke="var(--color-border-hover)"
          strokeWidth="1.5"
        />

        {Array.from({ length: 7 }, (_, index) => {
          const angle = (index * 2 * Math.PI) / 7 - Math.PI / 2;
          const x = 100 + 83 * Math.cos(angle);
          const y = 100 + 83 * Math.sin(angle);

          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r={index === 0 ? 8 : 5.5}
              fill={
                index === 0
                  ? "var(--color-primary)"
                  : "var(--color-background)"
              }
              stroke={
                index === 0
                  ? "none"
                  : "var(--color-border-hover)"
              }
              strokeWidth="1.5"
            />
          );
        })}
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <Logo variant="icon" />
      </div>
    </div>
  );
}
