import { useState } from "react";
import type { FormEvent } from "react";

import { Drawer } from "../ui/drawer";
import { Field } from "../ui/field";
import { Stepper } from "../ui/stepper";
import { Button } from "../ui/button";
import { Banner } from "../ui/banner";

import { api, ApiError } from "../../lib/api";

interface CreatedGoal {
  id: string;
  title: string;
  target: number;
}

interface CreateGoalDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreated: (goal: CreatedGoal) => void;
}

export function CreateGoalDrawer({
  open,
  onClose,
  onCreated,
}: CreateGoalDrawerProps) {
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState(3);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function reset() {
    setTitle("");
    setTarget(3);
    setError("");
    setMessage("");
  }

  function handleClose() {
    if (saving) return;

    reset();
    onClose();
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (saving) return;

    setError("");
    setMessage("");

    const name = title.trim();

    if (!name) {
      setError("Dê um nome para a meta.");
      return;
    }

    setSaving(true);

    try {
      const { goal } = await api<{ goal: CreatedGoal }>(
        "/api/goals",
        {
          method: "POST",
          body: JSON.stringify({
            title: name,
            target,
          }),
        },
      );

      reset();
      onCreated(goal);
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "GOAL_ALREADY_EXISTS"
      ) {
        setError(
          `Você já tem a meta "${name}". Use outro nome.`,
        );
      } else {
        setMessage(
          "Não deu pra salvar a meta. Confira a conexão e tente de novo.",
        );
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      title="Cadastrar meta"
      description="Uma atividade que te faz bem e quantas vezes por semana você quer fazer."
      onClose={handleClose}
      busy={saving}
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={saving}
          >
            Cancelar
          </Button>

          <Button
            type="submit"
            form="create-goal-form"
            loading={saving}
            disabled={!title.trim() || saving}
          >
            {saving ? "Salvando…" : "Salvar"}
          </Button>
        </div>
      }
    >
      <form
        id="create-goal-form"
        noValidate
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {message && (
          <Banner variant="error">
            {message}
          </Banner>
        )}

        <Field
          label="Qual a atividade?"
          placeholder="Meditar, nadar, ler…"
          name="title"
          autoFocus
          autoComplete="off"
          maxLength={120}
          value={title}
          error={error}
          disabled={saving}
          onChange={(event) => {
            setTitle(event.target.value);
            setError("");
            setMessage("");
          }}
        />

        <Stepper
          value={target}
          disabled={saving}
          onChange={setTarget}
        />
      </form>
    </Drawer>
  );
}