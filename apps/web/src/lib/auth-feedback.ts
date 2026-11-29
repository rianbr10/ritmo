export interface AuthFeedback {
    variant: "info" | "error";
    message: string;
}

export function getOAuthFeedback(
    error: string | null,
): AuthFeedback | null {
    if (!error) return null;

    const code = error.toLowerCase();

    if (
        code === "access_denied" ||
        code === "user_cancelled" ||
        code === "user_canceled"
    ) {
        return {
            variant: "info",
            message:
                "O login com Google foi cancelado. Tente de novo ou entre com e-mail.",
        };
    }

    return {
        variant: "error",
        message:
            "Não deu pra entrar com o Google agora. Tente de novo em instantes.",
    };
}