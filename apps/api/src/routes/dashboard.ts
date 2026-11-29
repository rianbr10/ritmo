import { Hono } from "hono";

import {
  requireAuth,
  type AuthVariables,
} from "../middlewares/auth";

import { getDashboard } from "../services/dashboard";

export const dashboardRoutes = new Hono<{
  Variables: AuthVariables;
}>();

dashboardRoutes.use("*", requireAuth);

dashboardRoutes.get("/", async (c) => {
  const user = c.get("user");
  const dashboard = await getDashboard(user.id);

  c.header("Cache-Control", "no-store");

  return c.json(dashboard);
});
