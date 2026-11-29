import { useState } from "react";
import type { FormEvent } from "react";

import { Drawer } from "../ui/drawer";
import { Field } from "../ui/field";
import { Stepper } from "../ui/stepper";
import { Button } from "../ui/button";
import { Banner } from "../ui/banner";

import { api, ApiError } from "../../lib/api";
import type { WeeklyGoal } from "../../types/dashboard";

interface EditGoalDrawerProps {
    goal: WeeklyGoal;
    onClose: () => void;
    onSaved: () => void;
}

export function EditGoalDrawer({
    goal,
    onClose,
    onSaved,
}: EditGoalDrawerProps) {
    const [title, setTitle] = useState(goal.title);
    const [target, setTarget] = useState(goal.target);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    function handleClose() {
        if (!saving) {
            onClose();
        }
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
            await api(`/api/goals/${goal.id}`, {
                method: "PATCH",
                body: JSON.stringify({
                    title: name,
                    target,
                }),
            });

            onSaved();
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
            open
            title="Editar meta"
            description="Mude o nome ou quantas vezes por semana. O que você já marcou continua contando."
            onClose={handleClose}
            busy={saving}
            footer={
                <div className="grid grid-cols-2 gap-3">
                    <Button
                        variant="secondary"
                        disabled={saving}
                        onClick={handleClose}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="submit"
                        form="edit-goal-form"
                        loading={saving}
                        disabled={!title.trim() || saving}
                    >
                        {saving
                            ? "Salvando…"
                            : "Salvar alterações"}
                    </Button>
                </div>
            }
        >
            <form
                id="edit-goal-form"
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
                    name="title"
                    placeholder="Meditar, nadar, ler…"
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

                {target < goal.completed && (
                    <Banner variant="info">
                        Você já marcou {goal.completed} vezes
                        nesta semana. Com {target}, a meta fica
                        fechada até domingo.
                    </Banner>
                )}
            </form>
        </Drawer>
    );
}