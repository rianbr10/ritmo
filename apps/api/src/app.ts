import { Hono } from "hono";
import { cors } from "hono/cors";
import { serveStatic } from "@hono/bun";
import { sql } from "drizzle-orm";

import { db } from "./db";
import { auth } from "./auth";
import { requireAuth } from "./middlewares/auth";
import { goalRoutes } from "./routes/goals";
import { completionRoutes } from "./routes/completions";
import { dashboardRoutes } from "./routes/dashboard";

const app = new Hono();

const frontendUrl =
  process.env.FRONTEND_URL ??
  "http://localhost:5173";

app.use(
  "/api/*",
  cors({
    origin: frontendUrl,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

app.use("/api/*", async (c, next) => {
  const method = c.req.method;

  const isMutation = ![
    "GET",
    "HEAD",
    "OPTIONS",
  ].includes(method);

  const origin = c.req.header("Origin");

  if (
    isMutation &&
    origin &&
    origin !== frontendUrl
  ) {
    return c.json(
      {
        code: "FORBIDDEN_ORIGIN",
        message: "Origem não autorizada.",
      },
      403,
    );
  }

  await next();
});

app.all("/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

app.get("/health", async (c) => {
  try {
    await db.execute(sql`SELECT 1`);

    return c.json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return c.json(
      {
        status: "error",
        database: "disconnected",
      },
      503,
    );
  }
});

app.get("/api/me", requireAuth, (c) => {
  return c.json({
    user: c.get("user"),
  });
});

app.route("/api/goals", goalRoutes);
app.route("/api/completions", completionRoutes);
app.route("/api/dashboard", dashboardRoutes);

app.all("/api/*", (c) => {
  return c.json(
    {
      code: "NOT_FOUND",
      message: "Rota não encontrada.",
    },
    404,
  );
});

if (process.env.NODE_ENV === "production") {
  app.use(
    "/assets/*",
    async (c, next) => {
      await next();

      if (c.res.status === 200) {
        c.header(
          "Cache-Control",
          "public, max-age=31536000, immutable",
        );
      }
    },
  );

  app.get(
    "/assets/*",
    serveStatic({
      root: "../web/dist",
    }),
  );

  app.get("/assets/*", (c) => c.notFound());

  app.get(
    "/favicon.svg",
    serveStatic({
      path: "../web/dist/favicon.svg",
    }),
  );

  app.get("*", async (c) => {
    const acceptsHtml =
      c.req.header("Accept")?.includes("text/html");

    if (!acceptsHtml) {
      return c.notFound();
    }

    const index = Bun.file("../web/dist/index.html");

    if (!(await index.exists())) {
      return c.text(
        "Frontend build unavailable.",
        503,
      );
    }

    return new Response(index, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  });
}

app.onError((error, c) => {
  console.error("Unhandled API error:", error);

  return c.json(
    {
      message: "Algo deu errado. Tente novamente.",
    },
    500,
  );
});

export { app };