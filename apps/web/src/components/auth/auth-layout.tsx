import type { ReactNode } from "react";
import { Logo } from "../ui/logo";

interface AuthLayoutProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function AuthLayout({
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-dvh justify-center px-5 py-15 md:items-center md:py-10">
      <div className="w-full max-w-100">
        <header className="mb-6">
          <Logo />
        </header>

        <section>
          <div className="mb-8 space-y-2">
            <h1 className="text-[28px] leading-9 font-semibold">
              {title}
            </h1>

            {description && (
              <p className="text-base leading-6 text-muted">
                {description}
              </p>
            )}
          </div>

          {children}
        </section>
      </div>
    </main>
  );
}
