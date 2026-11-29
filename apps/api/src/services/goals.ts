import {
  and,
  asc,
  eq,
  gte,
  isNull,
  lte,
} from "drizzle-orm";

import { db } from "../db";
import { goals, completions } from "../db/schema";
import { getWeekRange } from "../utils/dates";

import type {
  CreateGoalInput,
  UpdateGoalInput,
} from "../validators/goals";

export async function listGoals(userId: string) {
  return db
    .select()
    .from(goals)
    .where(
      and(
        eq(goals.userId, userId),
        isNull(goals.deletedAt),
      ),
    )
    .orderBy(asc(goals.createdAt));
}

export async function createGoal(
  userId: string,
  input: CreateGoalInput,
) {
  const [goal] = await db
    .insert(goals)
    .values({
      userId,
      title: input.title,
      target: input.target,
    })
    .returning();

  return goal!;
}

export async function updateGoal(
  userId: string,
  goalId: string,
  input: UpdateGoalInput,
) {
  const [goal] = await db
    .update(goals)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(goals.id, goalId),
        eq(goals.userId, userId),
        isNull(goals.deletedAt),
      ),
    )
    .returning();

  return goal ?? null;
}

export async function deleteGoal(
  userId: string,
  goalId: string,
) {
  const week = getWeekRange();
  const now = new Date();

  return db.transaction(async (tx) => {
    const [goal] = await tx
      .update(goals)
      .set({
        deletedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(goals.id, goalId),
          eq(goals.userId, userId),
          isNull(goals.deletedAt),
        ),
      )
      .returning();

    if (!goal) return null;

    await tx
      .delete(completions)
      .where(
        and(
          eq(completions.goalId, goalId),
          gte(completions.completionDate, week.start),
          lte(completions.completionDate, week.end),
        ),
      );

    return goal;
  });
}
