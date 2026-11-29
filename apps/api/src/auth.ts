import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";

import {
  createAuthMiddleware,
  APIError,
} from "better-auth/api";

import { eq } from "drizzle-orm";

import { db } from "./db";
import * as schema from "./db/auth-schema";
import { sendPasswordResetEmail } from "./services/email";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  appName: "Ritmo",

  advanced: {
    ipAddress: {
      ipAddressHeaders: ["x-real-ip"],
    },
  },

  trustedOrigins: [
    process.env.FRONTEND_URL ?? "http://localhost:5173",
  ],

  rateLimit: {
    enabled: true,

    customRules: {
      "/sign-in/email": {
        window: 60,
        max: 5,
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;

      const email = ctx.body?.email;
      const password = ctx.body?.password;

      if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !password
      ) {
        return;
      }

      const [existingUser] = await db
        .select({
          id: schema.user.id,
        })
        .from(schema.user)
        .where(
          eq(
            schema.user.email,
            email.trim().toLowerCase(),
          ),
        )
        .limit(1);

      if (!existingUser) return;

      const accounts = await db
        .select({
          providerId: schema.account.providerId,
          password: schema.account.password,
        })
        .from(schema.account)
        .where(
          eq(
            schema.account.userId,
            existingUser.id,
          ),
        );

      const hasGoogle = accounts.some(
        (account) => account.providerId === "google",
      );

      const hasPassword = accounts.some(
        (account) =>
          account.providerId === "credential" &&
          Boolean(account.password),
      );

      if (hasGoogle && !hasPassword) {
        await ctx.context.password.hash(password);

        throw new APIError("UNAUTHORIZED", {
          code: "GOOGLE_ONLY_ACCOUNT",
          message:
            'Essa conta foi criada com o Google. Use "Continuar com Google" para entrar.',
        });
      }
    }),
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    resetPasswordTokenExpiresIn: 60 * 60,
    revokeSessionsOnPasswordReset: true,

    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail({
        email: user.email,
        url,
      });
    },
  },

  socialProviders:
    googleClientId && googleClientSecret
      ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
      : {},
});