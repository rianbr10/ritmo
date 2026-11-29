import { z } from "zod";

const titleSchema = z
  .string()
  .trim()
  .min(1, "Dê um nome para a meta.")
  .max(120, "O nome deve ter no máximo 120 caracteres.");

const targetSchema = z
  .number()
  .int("Escolha de 1 a 7 vezes.")
  .min(1, "Escolha de 1 a 7 vezes.")
  .max(7, "Escolha de 1 a 7 vezes.");

export const createGoalSchema = z.object({
  title: titleSchema,
  target: targetSchema,
}).strict();

export const updateGoalSchema = createGoalSchema
  .partial()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.target !== undefined,
    {
      message: "Informe pelo menos uma alteração.",
    },
  );

export const goalIdSchema = z.string().uuid(
  "Identificador de meta inválido.",
);

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
