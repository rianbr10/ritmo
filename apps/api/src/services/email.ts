const apiKey = process.env.BREVO_API_KEY;
const emailFrom = process.env.EMAIL_FROM;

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
  const isDevLoggingEnabled =
    process.env.NODE_ENV !== "production" &&
    process.env.RESET_PASSWORD_LOG === "true";

  if (isDevLoggingEnabled) {
    console.info("[DEV] Password reset:", email, url);
  }

  if (!apiKey || !emailFrom) {
    if (isDevLoggingEnabled) {
      return;
    }

    throw new Error("Email provider is not configured.");
  }

  const safeUrl = escapeHtml(url);

  const textContent = [
    "Ritmo",
    "",
    "Recebemos um pedido para redefinir sua senha.",
    "",
    `Crie uma nova senha: ${url}`,
    "",
    "Este link vale por 1 hora.",
    "",
    "Se você não solicitou essa alteração, ignore este e-mail.",
  ].join("\n");

  const htmlContent = `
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
    `;

  let response: Response;

  try {
    response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "Ritmo",
            email: emailFrom,
          },
          to: [{ email }],
          subject: "Crie uma nova senha — Ritmo",
          textContent,
          htmlContent,
        }),
        signal: AbortSignal.timeout(10_000),
      },
    );
  } catch {
    console.error(
      "Password reset email failed: provider unavailable.",
    );

    throw new Error("Failed to send password reset email.");
  }

  if (!response.ok) {
    console.error("Password reset email failed:", {
      provider: "brevo",
      status: response.status,
    });

    throw new Error("Failed to send password reset email.");
  }
}