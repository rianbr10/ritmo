import { Hono } from "hono";

import {
  requireAuth,
  type AuthVariables,
} from "../middlewares/auth";

import { goalIdSchema } from "../validators/goals";

import {
  completeGoal,
  undoCompletion,
} from "../services/completions";

export const completionRoutes = new Hono<{
  Variables: AuthVariables;
}>();

completionRoutes.use("*", requireAuth);

completionRoutes.post("/:goalId", async (c) => {
  const user = c.get("user");
  const id = goalIdSchema.safeParse(
    c.req.param("goalId"),
  );

  if (!id.success) {
    return c.json(
      {
        code: "INVALID_ID",
        message: "Identificador de meta inválido.",
      },
      400,
    );
  }

  const result = await completeGoal(user.id, id.data);

  switch (result.status) {
    case "NOT_FOUND":
      return c.json(
        {
          code: "GOAL_NOT_FOUND",
          message: "Meta não encontrada.",
        },
        404,
      );

    case "ALREADY_COMPLETED":
      return c.json(
        {
          code: "ALREADY_COMPLETED",
          message: "Você já marcou essa meta hoje.",
        },
        409,
      );

    case "WEEKLY_TARGET_REACHED":
      return c.json(
        {
          code: "WEEKLY_TARGET_REACHED",
          message: "Você já completou essa meta nesta semana.",
        },
        409,
      );

    case "SUCCESS":
      return c.json(
        {
          completion: result.completion,
          completed: result.completed,
          target: result.target,
        },
        201,
      );
  }
});

completionRoutes.delete("/:id", async (c) => {
  const user = c.get("user");
  const id = goalIdSchema.safeParse(c.req.param("id"));

  if (!id.success) {
    return c.json(
      {
        code: "INVALID_ID",
        message: "Identificador inválido.",
      },
      400,
    );
  }

  const completion = await undoCompletion(
    user.id,
    id.data,
  );

  if (!completion) {
    return c.json(
      {
        code: "COMPLETION_NOT_FOUND",
        message: "Conclusão não encontrada nesta semana.",
      },
      404,
    );
  }

  return c.json({ success: true });
});
