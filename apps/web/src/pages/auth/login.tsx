import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { AuthLayout } from "../../components/auth/auth-layout";
import { AuthDivider } from "../../components/auth/auth-divider";
import { GoogleButton } from "../../components/auth/google-button";

import { Field } from "../../components/ui/field";
import { Button } from "../../components/ui/button";
import { Banner } from "../../components/ui/banner";

import { authClient } from "../../lib/auth-client";
import { getOAuthFeedback } from "../../lib/auth-feedback";

import {
  emailSchema,
  loginSchema,
} from "../../lib/auth-validation";

export function LoginPage() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const oauthFeedback = getOAuthFeedback(
    searchParams.get("error"),
  );

  const sessionExpired =
    searchParams.get("session") === "expired";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [message, setMessage] = useState("");

  const [messageVariant, setMessageVariant] =
    useState<"info" | "error">("error");

  const [invalidCredentials, setInvalidCredentials] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const [googleLoading, setGoogleLoading] =
    useState(false);

  const busy = loading || googleLoading;

  function clearOAuthFeedback() {
    const params = new URLSearchParams(searchParams);

    params.delete("error");
    params.delete("error_description");
    params.delete("session");

    setSearchParams(params, { replace: true });
  }

  function showMessage(
    message: string,
    variant: "info" | "error" = "error",
  ) {
    setMessageVariant(variant);
    setMessage(message);
  }

  function validateEmail() {
    if (!email.trim()) return;

    const result = emailSchema.safeParse(email);

    setErrors((current) => ({
      ...current,
      email: result.success
        ? ""
        : result.error.issues[0]?.message ?? "",
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy) return;

    clearOAuthFeedback();

    setMessage("");
    setInvalidCredentials(false);
    setErrors({});

    const result = loginSchema.safeParse({
      email,
      password,
    });

    if (!result.success) {
      const nextErrors: Record<string, string> = {};

      for (const issue of result.error.issues) {
        const field = String(issue.path[0]);

        nextErrors[field] ??= issue.message;
      }

      setErrors(nextErrors);
      return;
    }

    if (!navigator.onLine) {
      showMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.signIn.email({
        email: result.data.email,
        password: result.data.password,
      });

      if (error) {
        if (error.code === "GOOGLE_ONLY_ACCOUNT") {
          showMessage(
            'Essa conta foi criada com o Google. Use "Continuar com Google" para entrar.',
            "info",
          );

          return;
        }

        if (error.status === 429) {
          showMessage(
            "Muitas tentativas. Aguarde um minuto e tente de novo.",
          );

          return;
        }

        const invalid =
          error.status === 401 ||
          error.code === "INVALID_EMAIL_OR_PASSWORD";

        setInvalidCredentials(invalid);

        showMessage(
          invalid
            ? "E-mail ou senha incorretos. Confira e tente de novo."
            : "Não deu pra entrar. Tente de novo.",
        );

        return;
      }

      navigate("/", { replace: true });
    } catch {
      showMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (busy) return;

    clearOAuthFeedback();

    setMessage("");
    setInvalidCredentials(false);

    if (!navigator.onLine) {
      showMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );

      return;
    }

    setGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
        errorCallbackURL: `${window.location.origin}/entrar`,
      });

      if (error) {
        showMessage(
          "Não deu pra entrar com o Google agora. Tente de novo em instantes.",
        );
      }
    } catch {
      showMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Entrar"
      description="Que bom te ver de novo. Continue de onde parou na sua semana."
    >
      <div className="space-y-4">
        {sessionExpired && (
          <Banner variant="info">
            Sua sessão expirou. Entre de novo para continuar.
          </Banner>
        )}

        <GoogleButton
          onClick={handleGoogle}
          loading={googleLoading}
          disabled={loading}
        />

        {oauthFeedback && !message && (
          <Banner variant={oauthFeedback.variant}>
            {oauthFeedback.message}
          </Banner>
        )}

        {message && (
          <Banner variant={messageVariant}>
            {message}
          </Banner>
        )}

        <AuthDivider />

        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <Field
            label="E-mail"
            type="email"
            name="email"
            placeholder="voce@email.com"
            autoComplete="email"
            value={email}
            error={errors.email}
            invalid={invalidCredentials}
            disabled={busy}
            onBlur={validateEmail}
            onChange={(event) => {
              setEmail(event.target.value);

              setErrors((current) => ({
                ...current,
                email: "",
              }));

              setInvalidCredentials(false);
              setMessage("");
            }}
          />

          <Field
            label="Senha"
            type="password"
            name="password"
            placeholder="Sua senha"
            autoComplete="current-password"
            value={password}
            error={errors.password}
            invalid={invalidCredentials}
            disabled={busy}
            onChange={(event) => {
              setPassword(event.target.value);

              setErrors((current) => ({
                ...current,
                password: "",
              }));

              setInvalidCredentials(false);
              setMessage("");
            }}
          />

          <div className="flex justify-end">
            <Link
              to="/recuperar-senha"
              className="text-sm leading-5 text-muted underline underline-offset-2 hover:text-foreground"
            >
              Esqueci minha senha
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full min-h-10! py-2!"
            loading={loading}
            disabled={googleLoading}
          >
            {loading ? "Entrando…" : "Entrar"}
          </Button>
        </form>

        <p className="pt-3 text-center text-sm leading-5 text-muted">
          Ainda não tem conta?{" "}
          <Link
            to="/criar-conta"
            className="text-primary-hover underline underline-offset-2"
          >
            Criar conta
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}