import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM;

const resend = apiKey ? new Resend(apiKey) : null;

interface PasswordResetEmailInput {
    email: string;
    url: string;
}

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export async function sendPasswordResetEmail({
    email,
    url,
}: PasswordResetEmailInput) {
    if (
        process.env.NODE_ENV !== "production" &&
        process.env.RESET_PASSWORD_LOG === "true"
    ) {
        console.info("[DEV] Password reset:", email, url);
    }

    if (!resend || !emailFrom) {
        if (
            process.env.NODE_ENV !== "production" &&
            process.env.RESET_PASSWORD_LOG === "true"
        ) {
            return;
        }

        throw new Error("Email provider is not configured.");
    }

    const safeUrl = escapeHtml(url);

    const { error } = await resend.emails.send({
        from: emailFrom,
        to: email,
        subject: "Crie uma nova senha — Ritmo",

        text: [
            "Ritmo",
            "",
            "Recebemos um pedido para redefinir sua senha.",
            "",
            `Crie uma nova senha: ${url}`,
            "",
            "Este link vale por 1 hora.",
            "",
            "Se você não solicitou essa alteração, ignore este e-mail.",
        ].join("\n"),

        html: `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <body style="
          margin: 0;
          padding: 32px 20px;
          background-color: #09090b;
          color: #f4f4f5;
          font-family: Arial, sans-serif;
        ">
          <div style="
            max-width: 400px;
            margin: 0 auto;
          ">
            <div style="
              color: #a3e635;
              font-size: 22px;
              font-weight: 600;
              margin-bottom: 32px;
            ">
              ritmo
            </div>

            <h1 style="
              font-size: 28px;
              line-height: 36px;
              font-weight: 600;
              margin: 0 0 16px;
            ">
              Crie uma nova senha
            </h1>

            <p style="
              color: #a1a1aa;
              font-size: 16px;
              line-height: 24px;
            ">
              Recebemos um pedido para redefinir sua senha.
              Clique no botão abaixo para criar uma nova.
            </p>

            <a href="${safeUrl}" style="
              display: block;
              margin: 32px 0;
              padding: 14px 20px;
              background-color: #a3e635;
              color: #09090b;
              border-radius: 12px;
              font-size: 14px;
              font-weight: 500;
              text-align: center;
              text-decoration: none;
            ">
              Criar nova senha
            </a>

            <p style="
              color: #a1a1aa;
              font-size: 14px;
              line-height: 20px;
            ">
              Este link vale por 1 hora.
            </p>

            <hr style="
              border: 0;
              border-top: 1px solid #27272a;
              margin: 24px 0;
            ">

            <p style="
              color: #a1a1aa;
              font-size: 12px;
              line-height: 16px;
            ">
              Se você não solicitou essa alteração,
              ignore este e-mail.
            </p>
          </div>
        </body>
      </html>
    `,
    });

    if (error) {
        console.error("Password reset email failed:", {
            name: error.name,
            message: error.message,
        });

        throw new Error("Failed to send password reset email.");
    }
}