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
  signupSchema,
} from "../../lib/auth-validation";

export function SignupPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const oauthFeedback = getOAuthFeedback(
    searchParams.get("error"),
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [message, setMessage] = useState("");
  const [duplicateEmail, setDuplicateEmail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const busy = loading || googleLoading;

  function clearOAuthFeedback() {
    if (searchParams.has("error")) {
      const params = new URLSearchParams(searchParams);

      params.delete("error");
      params.delete("error_description");

      setSearchParams(params, { replace: true });
    }
  }

  function clearError(field: string) {
    setErrors((current) => ({
      ...current,
      [field]: "",
    }));

    setMessage("");

    if (field === "email") {
      setDuplicateEmail(false);
    }
  }

  function validateEmail() {
    if (!email.trim() || duplicateEmail) return;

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
    setErrors({});
    setDuplicateEmail(false);

    const result = signupSchema.safeParse({
      name,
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

    setLoading(true);

    try {
      const { error } = await authClient.signUp.email({
        name: result.data.name,
        email: result.data.email,
        password: result.data.password,
      });

      if (error) {
        if (
          error.code === "USER_ALREADY_EXISTS" ||
          error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
        ) {
          setDuplicateEmail(true);
        } else {
          setMessage(
            "Não deu pra criar sua conta. Tente de novo.",
          );
        }

        return;
      }

      navigate("/", { replace: true });
    } catch {
      setMessage(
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
    setGoogleLoading(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin,
        errorCallbackURL: `${window.location.origin}/criar-conta`,
      });

      if (error) {
        setMessage(
          "Não deu pra entrar com o Google agora. Tente de novo em instantes.",
        );
      }
    } catch {
      setMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Criar conta"
      description="Leva menos de um minuto. Depois é só cadastrar a primeira meta."
    >
      <div className="space-y-4">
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
          <Banner variant="error">{message}</Banner>
        )}

        <AuthDivider />

        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <Field
            label="Nome"
            name="name"
            placeholder="Como podemos te chamar?"
            autoComplete="name"
            value={name}
            error={errors.name}
            disabled={busy}
            onChange={(event) => {
              setName(event.target.value);
              clearError("name");
            }}
          />

          <div className="space-y-2">
            <Field
              label="E-mail"
              type="email"
              name="email"
              placeholder="voce@email.com"
              autoComplete="email"
              value={email}
              error={errors.email}
              invalid={duplicateEmail}
              aria-describedby={
                duplicateEmail
                  ? "duplicate-email-error"
                  : undefined
              }
              disabled={busy}
              onBlur={validateEmail}
              onChange={(event) => {
                setEmail(event.target.value);
                clearError("email");
              }}
            />

            {duplicateEmail && (
              <p
                id="duplicate-email-error"
                role="alert"
                className="text-xs leading-4 text-danger"
              >
                Já existe uma conta com esse e-mail.{" "}
                <Link
                  to="/entrar"
                  className="underline underline-offset-2"
                >
                  Quer entrar?
                </Link>
              </p>
            )}
          </div>

          <Field
            label="Senha"
            type="password"
            name="password"
            placeholder="Crie uma senha"
            autoComplete="new-password"
            value={password}
            hint="Mínimo de 8 caracteres."
            error={errors.password}
            disabled={busy}
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
            }}
          />

          <Button
            type="submit"
            className="w-full min-h-10! py-2!"
            loading={loading}
            disabled={googleLoading}
          >
            {loading ? "Criando conta…" : "Criar conta"}
          </Button>
        </form>

        <p className="pt-3 text-center text-sm leading-5 text-muted">
          Já tem conta?{" "}
          <Link
            to="/entrar"
            className="text-primary-hover underline underline-offset-2"
          >
            Entrar
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}