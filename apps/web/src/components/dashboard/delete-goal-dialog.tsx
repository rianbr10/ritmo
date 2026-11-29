import { useState } from "react";

import { Dialog } from "../ui/dialog";
import { Button } from "../ui/button";
import { Banner } from "../ui/banner";

import { api } from "../../lib/api";
import type { WeeklyGoal } from "../../types/dashboard";

interface DeleteGoalDialogProps {
    goal: WeeklyGoal;
    onClose: () => void;
    onDeleted: () => void;
}

export function DeleteGoalDialog({
    goal,
    onClose,
    onDeleted,
}: DeleteGoalDialogProps) {
    const [deleting, setDeleting] = useState(false);
    const [failed, setFailed] = useState(false);

    const description =
        goal.completed === 0
            ? "Essa meta será excluída. Não dá pra desfazer."
            : goal.completed === 1
                ? "A vez que você marcou nesta semana também sai do histórico. Não dá pra desfazer."
                : `As ${goal.completed} vezes que você marcou nesta semana também saem do histórico. Não dá pra desfazer.`;

    function handleClose() {
        if (!deleting) {
            onClose();
        }
    }

    async function handleDelete() {
        if (deleting) return;

        setDeleting(true);
        setFailed(false);

        try {
            await api(`/api/goals/${goal.id}`, {
                method: "DELETE",
            });

            onDeleted();
        } catch {
            setFailed(true);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <Dialog
            open
            title={`Excluir "${goal.title}"?`}
            description={description}
            onClose={handleClose}
            busy={deleting}
        >
            {failed && (
                <div className="w-full">
                    <Banner variant="error">
                        Não deu pra excluir "{goal.title}".
                        Confira a conexão.
                    </Banner>
                </div>
            )}

            <Button
                variant="secondary"
                disabled={deleting}
                onClick={handleClose}
            >
                Cancelar
            </Button>

            <Button
                variant="danger"
                loading={deleting}
                onClick={() => void handleDelete()}
            >
                {deleting
                    ? "Excluindo…"
                    : failed
                        ? "Tentar de novo"
                        : "Excluir meta"}
            </Button>
        </Dialog>
    );
}