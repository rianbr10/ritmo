import { CircleCheck } from "lucide-react";

interface WeekCompleteProps {
    total: number;
    weekEnd: string;
}

export function WeekComplete({
    total,
    weekEnd,
}: WeekCompleteProps) {
    const nextWeek = new Date(
        `${weekEnd}T12:00:00Z`,
    );

    nextWeek.setUTCDate(
        nextWeek.getUTCDate() + 1,
    );

    const nextDate = new Intl.DateTimeFormat(
        "pt-BR",
        {
            day: "numeric",
            month: "long",
            timeZone: "UTC",
        },
    ).format(nextWeek);

    return (
        <div className="mt-6 flex items-start gap-3 rounded-md bg-primary/12 p-4">
            <CircleCheck
                size={20}
                strokeWidth={1.5}
                className="mt-0.5 shrink-0 text-primary"
            />

            <div className="min-w-0 space-y-1">
                <h2 className="text-base leading-6 font-medium text-foreground">
                    Semana fechada
                </h2>

                <p className="text-sm leading-5 text-muted">
                    Você completou as {total} vezes que planejou.
                    A próxima semana começa domingo, {nextDate}.
                </p>
            </div>
        </div>
    );
}