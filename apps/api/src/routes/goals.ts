import { Hono } from "hono";

import {
  requireAuth,
  type AuthVariables,
} from "../middlewares/auth";

import {
  createGoalSchema,
  updateGoalSchema,
  goalIdSchema,
} from "../validators/goals";

import {
  listGoals,
  createGoal,
  updateGoal,
  deleteGoal,
} from "../services/goals";

import { isUniqueViolation } from "../utils/database-errors";

export const goalRoutes = new Hono<{
  Variables: AuthVariables;
}>();

goalRoutes.use("*", requireAuth);

goalRoutes.get("/", async (c) => {
  const user = c.get("user");
  const goals = await listGoals(user.id);

  return c.json({ goals });
});

goalRoutes.post("/", async (c) => {
  const user = c.get("user");
  const body = await c.req.json().catch(() => null);
  const result = createGoalSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        code: "VALIDATION_ERROR",
        message: "Confira os dados informados.",
        issues: result.error.issues,
      },
      400,
    );
  }

  try {
    const goal = await createGoal(user.id, result.data);

    return c.json({ goal }, 201);
  } catch (error) {
    if (isUniqueViolation(error)) {
      return c.json(
        {
          code: "GOAL_ALREADY_EXISTS",
          message: `Você já tem a meta "${result.data.title}". Use outro nome.`,
        },
        409,
      );
    }

    throw error;
  }
});

goalRoutes.patch("/:id", async (c) => {
  const user = c.get("user");
  const id = goalIdSchema.safeParse(c.req.param("id"));

  if (!id.success) {
    return c.json(
      {
        code: "INVALID_ID",
        message: "Identificador de meta inválido.",
      },
      400,
    );
  }

  const body = await c.req.json().catch(() => null);
  const result = updateGoalSchema.safeParse(body);

  if (!result.success) {
    return c.json(
      {
        code: "VALIDATION_ERROR",
        message: "Confira os dados informados.",
        issues: result.error.issues,
      },
      400,
    );
  }

  try {
    const goal = await updateGoal(
      user.id,
      id.data,
      result.data,
    );

    if (!goal) {
      return c.json(
        {
          code: "GOAL_NOT_FOUND",
          message: "Meta não encontrada.",
        },
        404,
      );
    }

    return c.json({ goal });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return c.json(
        {
          code: "GOAL_ALREADY_EXISTS",
          message: `Você já tem a meta "${result.data.title}". Use outro nome.`,
        },
        409,
      );
    }

    throw error;
  }
});

goalRoutes.delete("/:id", async (c) => {
  const user = c.get("user");
  const id = goalIdSchema.safeParse(c.req.param("id"));

  if (!id.success) {
    return c.json(
      {
        code: "INVALID_ID",
        message: "Identificador de meta inválido.",
      },
      400,
    );
  }

  const goal = await deleteGoal(user.id, id.data);

  if (!goal) {
    return c.json(
      {
        code: "GOAL_NOT_FOUND",
        message: "Meta não encontrada.",
      },
      404,
    );
  }

  return c.json({ success: true });
});
