import {
  and,
  eq,
  gte,
  lte,
  isNull,
  count,
} from "drizzle-orm";

import { db } from "../db";
import { goals, completions } from "../db/schema";
import { getWeekRange } from "../utils/dates";

export async function completeGoal(
  userId: string,
  goalId: string,
) {
  return db.transaction(async (tx) => {
    const [goal] = await tx
      .select()
      .from(goals)
      .where(
        and(
          eq(goals.id, goalId),
          eq(goals.userId, userId),
          isNull(goals.deletedAt),
        ),
      )
      .for("update");

    if (!goal) {
      return { status: "NOT_FOUND" } as const;
    }

    const now = new Date();
    const week = getWeekRange(now);

    const [existingCompletion] = await tx
      .select()
      .from(completions)
      .where(
        and(
          eq(completions.goalId, goalId),
          eq(completions.completionDate, week.today),
        ),
      )
      .limit(1);

    if (existingCompletion) {
      return { status: "ALREADY_COMPLETED" } as const;
    }

    const [weeklyCount] = await tx
      .select({ total: count() })
      .from(completions)
      .where(
        and(
          eq(completions.goalId, goalId),
          gte(completions.completionDate, week.start),
          lte(completions.completionDate, week.end),
        ),
      );

    const completed = weeklyCount?.total ?? 0;

    if (completed >= goal.target) {
      return { status: "WEEKLY_TARGET_REACHED" } as const;
    }

    const [completion] = await tx
      .insert(completions)
      .values({
        goalId,
        completionDate: week.today,
        completedAt: now,
      })
      .returning();

    return {
      status: "SUCCESS",
      completion: completion!,
      completed: completed + 1,
      target: goal.target,
    } as const;
  });
}

export async function undoCompletion(
  userId: string,
  completionId: string,
) {
  return db.transaction(async (tx) => {
    const [record] = await tx
      .select({
        goalId: goals.id,
      })
      .from(completions)
      .innerJoin(
        goals,
        eq(completions.goalId, goals.id),
      )
      .where(
        and(
          eq(completions.id, completionId),
          eq(goals.userId, userId),
          isNull(goals.deletedAt),
        ),
      )
      .for("update", { of: goals });

    if (!record) {
      return null;
    }

    const week = getWeekRange();

    const [completion] = await tx
      .delete(completions)
      .where(
        and(
          eq(completions.id, completionId),
          eq(completions.goalId, record.goalId),
          gte(completions.completionDate, week.start),
          lte(completions.completionDate, week.end),
        ),
      )
      .returning();

    return completion ?? null;
  });
}
