import { Plus } from "lucide-react";

import { Button } from "../ui/button";
import { EmptyIllustration } from "../ui/empty-illustration";

interface EmptyStateProps {
    onCreate: () => void;
    disabled?: boolean;
}

export function EmptyState({
    onCreate,
    disabled = false,
}: EmptyStateProps) {
    return (
        <section className="mx-auto flex w-full max-w-120 flex-col items-center pt-20 text-center md:pt-28">
            <EmptyIllustration />

            <div className="mt-6 space-y-2">
                <h1 className="text-xl leading-7 font-semibold">
                    Sua semana começa aqui
                </h1>

                <p className="text-base leading-6 text-muted">
                    Cadastre uma atividade que te faz bem e
                    quantas vezes por semana você quer fazer.
                </p>
            </div>

            <Button
                className="mt-6 min-h-10! py-2!"
                icon={
                    <Plus size={16} strokeWidth={1.5} />
                }
                disabled={disabled}
                onClick={onCreate}
            >
                Cadastrar primeira meta
            </Button>
        </section>
    );
}