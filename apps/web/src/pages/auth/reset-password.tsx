import { useState } from "react";
import type { FormEvent } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { CircleAlert } from "lucide-react";

import { AuthLayout } from "../../components/auth/auth-layout";
import { Field } from "../../components/ui/field";
import { Button } from "../../components/ui/button";
import { Banner } from "../../components/ui/banner";

import { authClient } from "../../lib/auth-client";

function ExpiredLink() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-dvh justify-center px-5 py-15 md:items-center md:py-10">
      <section className="w-full max-w-100">
        <div className="mb-8 flex size-14 items-center justify-center rounded-full bg-danger/12 text-danger">
          <CircleAlert
            size={24}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>

        <div className="mb-8 space-y-2">
          <h1 className="text-[28px] leading-9 font-semibold">
            Esse link expirou
          </h1>

          <p className="text-base leading-6 text-muted">
            Links de troca de senha valem por 1 hora.
            Peça um novo e use o mais recente que chegar.
          </p>
        </div>

        <Button
          className="w-full min-h-10! py-2!"
          onClick={() => navigate("/recuperar-senha")}
        >
          Pedir novo link
        </Button>

        <p className="mt-8 text-center text-sm leading-5 text-muted">
          Ou{" "}
          <Link
            to="/entrar"
            className="text-primary-hover underline underline-offset-2"
          >
            voltar para entrar
          </Link>
        </p>
      </section>
    </main>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");
  const urlError = searchParams.get("error");
  const email = searchParams.get("email");

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [expired, setExpired] = useState(false);

  if (!token || urlError || expired) {
    return <ExpiredLink />;
  }

  function clearError(field: string) {
    setErrors((current) => ({
      ...current,
      [field]: "",
    }));

    setMessage("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (loading || !token) return;

    setErrors({});
    setMessage("");

    const nextErrors: Record<string, string> = {};

    if (password.length < 8) {
      nextErrors.password =
        "A senha precisa ter pelo menos 8 caracteres.";
    }

    if (password.length > 128) {
      nextErrors.password =
        "Use no máximo 128 caracteres.";
    }

    if (!confirmation || password !== confirmation) {
      nextErrors.confirmation =
        "As senhas não são iguais.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);

    try {
      const { error } = await authClient.resetPassword({
        newPassword: password,
        token,
      });

      if (error) {
        if (
          error.code === "INVALID_TOKEN" ||
          error.code === "TOKEN_EXPIRED"
        ) {
          setExpired(true);
        } else {
          setMessage(
            "Não deu pra salvar a nova senha. Tente de novo.",
          );
        }

        return;
      }

      navigate("/entrar", { replace: true });
    } catch {
      setMessage(
        "Sem conexão. Confira a internet e tente de novo.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Crie uma nova senha"
      description={
        email
          ? `Para a conta ${email}.`
          : "Crie uma nova senha para sua conta."
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {message && (
          <Banner variant="error">{message}</Banner>
        )}

        <Field
          label="Nova senha"
          name="password"
          type="password"
          placeholder="Mínimo de 8 caracteres"
          autoComplete="new-password"
          value={password}
          error={errors.password}
          disabled={loading}
          onChange={(event) => {
            setPassword(event.target.value);
            clearError("password");
          }}
        />

        <Field
          label="Repita a nova senha"
          name="confirmation"
          type="password"
          placeholder="Digite de novo"
          autoComplete="new-password"
          value={confirmation}
          error={errors.confirmation}
          disabled={loading}
          onChange={(event) => {
            setConfirmation(event.target.value);
            clearError("confirmation");
          }}
        />

        <Button
          type="submit"
          loading={loading}
          className="w-full min-h-10! py-2!"
        >
          {loading
            ? "Salvando…"
            : "Salvar nova senha"}
        </Button>
      </form>
    </AuthLayout>
  );
}
