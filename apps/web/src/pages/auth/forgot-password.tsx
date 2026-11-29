import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail } from "lucide-react";

import { Field } from "../../components/ui/field";
import { Button } from "../../components/ui/button";
import { Banner } from "../../components/ui/banner";

import { authClient } from "../../lib/auth-client";
import { emailSchema } from "../../lib/auth-validation";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentEmail, setSentEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const [retryAt, setRetryAt] = useState(0);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!retryAt) return;

    const updateCooldown = () => {
      setCooldown(
        Math.max(
          0,
          Math.ceil((retryAt - Date.now()) / 1000),
        ),
      );
    };

    updateCooldown();

    const timer = window.setInterval(
      updateCooldown,
      1000,
    );

    return () => window.clearInterval(timer);
  }, [retryAt]);

  function validateEmail() {
    if (!email.trim()) return;

    const result = emailSchema.safeParse(email);

    setError(
      result.success
        ? ""
        : result.error.issues[0]?.message ?? "",
    );
  }

  async function sendLink(address: string) {
    if (loading || cooldown > 0) return;

    setLoading(true);
    setMessage("");

    try {
      const { error } =
        await authClient.requestPasswordReset({
          email: address,
          redirectTo: `${window.location.origin}/redefinir-senha?email=${encodeURIComponent(address)}`,
        });

      if (error) {
        setMessage(
          "Não deu pra enviar o link. Tente de novo.",
        );

        return;
      }

      setSentEmail(address);
      setSent(true);
      setCooldown(60);
      setRetryAt(Date.now() + 60_000);
    } catch {
      setMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading) return;

    const result = emailSchema.safeParse(email);

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? "",
      );

      return;
    }

    setError("");

    await sendLink(result.data);
  }

  const remainingTime = `${Math.floor(cooldown / 60)}:${String(
    cooldown % 60,
  ).padStart(2, "0")}`;

  return (
    <main className="flex min-h-dvh justify-center px-5 py-15 md:items-center md:py-10">
      <section className="w-full max-w-100">
        {!sent ? (
          <>
            <Link
              to="/entrar"
              className="mb-6 inline-flex items-center gap-2 text-sm leading-5 text-muted hover:text-foreground"
            >
              <ArrowLeft
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
              />

              Voltar para entrar
            </Link>

            <div className="mb-8 space-y-2">
              <h1 className="text-[28px] leading-9 font-semibold">
                Esqueceu a senha?
              </h1>

              <p className="text-base leading-6 text-muted">
                Digite o e-mail da sua conta e mandamos um link
                para criar uma nova.
              </p>
            </div>

            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {message && (
                <Banner variant="error">
                  {message}
                </Banner>
              )}

              <Field
                label="E-mail"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="voce@email.com"
                value={email}
                error={error}
                disabled={loading}
                onBlur={validateEmail}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setMessage("");
                }}
              />

              <Button
                type="submit"
                loading={loading}
                className="w-full min-h-10! py-2!"
              >
                {loading ? "Enviando…" : "Enviar link"}
              </Button>
            </form>
          </>
        ) : (
          <>
            <div className="mb-8 flex size-14 items-center justify-center rounded-full bg-primary/12 text-primary">
              <Mail
                size={24}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>

            <div className="mb-8 space-y-2">
              <h1 className="text-[28px] leading-9 font-semibold">
                Confira seu e-mail
              </h1>

              <p className="text-base leading-6 text-muted">
                Se existir uma conta com{" "}
                <span className="break-all font-medium text-foreground">
                  {sentEmail}
                </span>
                , você vai receber um link em alguns minutos.
                Ele vale por 1 hora.
              </p>
            </div>

            <div className="space-y-3">
              {message && (
                <Banner variant="error">
                  {message}
                </Banner>
              )}

              <Button
                type="button"
                variant="secondary"
                className="w-full min-h-10! py-2!"
                disabled={cooldown > 0}
                loading={loading}
                onClick={() => void sendLink(sentEmail)}
              >
                {loading
                  ? "Enviando…"
                  : cooldown > 0
                    ? `Reenviar em ${remainingTime}`
                    : "Reenviar link"}
              </Button>

              <p className="text-center text-xs leading-4 text-muted">
                Não chegou? Olhe a caixa de spam ou promoções.
              </p>
            </div>

            <p className="mt-8 text-center text-sm leading-5 text-muted">
              Lembrou a senha?{" "}
              <Link
                to="/entrar"
                className="text-primary-hover underline underline-offset-2"
              >
                Voltar para entrar
              </Link>
            </p>
          </>
        )}
      </section>
    </main>
  );
}
