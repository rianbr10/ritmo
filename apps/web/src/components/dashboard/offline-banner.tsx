import { Banner } from "../ui/banner";
import { formatTime } from "../../lib/dates";

interface OfflineBannerProps {
    page: "dashboard" | "goals";
    lastSyncedAt?: number;
}

export function OfflineBanner({
    page,
    lastSyncedAt,
}: OfflineBannerProps) {
    if (page === "goals") {
        return (
            <Banner variant="info">
                Você está sem conexão. Dá pra editar e
                excluir metas de novo quando a conexão
                voltar.
            </Banner>
        );
    }

    return (
        <Banner variant="info">
            Você está sem conexão.{" "}

            {lastSyncedAt
                ? `Mostrando o que foi salvo às ${formatTime(
                    new Date(lastSyncedAt).toISOString(),
                )}. `
                : ""}

            Dá pra marcar metas de novo quando a
            conexão voltar.
        </Banner>
    );
}