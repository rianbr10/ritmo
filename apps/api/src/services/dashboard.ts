import {
  and,
  asc,
  desc,
  eq,
  gte,
  isNull,
  lte,
} from "drizzle-orm";

import { db } from "../db";
import { goals, completions } from "../db/schema";
import { getWeekRange } from "../utils/dates";

export async function getDashboard(userId: string) {
  const week = getWeekRange();

  return db.transaction(
    async (tx) => {
      const activeGoals = await tx
        .select({
          id: goals.id,
          title: goals.title,
          target: goals.target,
          createdAt: goals.createdAt,
        })
        .from(goals)
        .where(
          and(
            eq(goals.userId, userId),
            isNull(goals.deletedAt),
          ),
        )
        .orderBy(asc(goals.createdAt));

      const history = await tx
        .select({
          id: completions.id,
          goalId: completions.goalId,
          title: goals.title,
          completionDate: completions.completionDate,
          completedAt: completions.completedAt,
        })
        .from(completions)
        .innerJoin(
          goals,
          eq(completions.goalId, goals.id),
        )
        .where(
          and(
            eq(goals.userId, userId),
            isNull(goals.deletedAt),
            gte(completions.completionDate, week.start),
            lte(completions.completionDate, week.end),
          ),
        )
        .orderBy(desc(completions.completedAt));

      const completionsByGoal = new Map<
        string,
        typeof history
      >();

      for (const completion of history) {
        const records =
          completionsByGoal.get(completion.goalId) ?? [];

        records.push(completion);

        completionsByGoal.set(completion.goalId, records);
      }

      const weeklyGoals = activeGoals.map((goal) => {
        const records =
          completionsByGoal.get(goal.id) ?? [];

        const completed = records.length;

        const completedToday = records.some(
          (record) => record.completionDate === week.today,
        );

        const isDone = completed >= goal.target;

        return {
          ...goal,
          completed,
          completedToday,
          isDone,
          canComplete: !completedToday && !isDone,
        };
      });

      const totalTarget = weeklyGoals.reduce(
        (total, goal) => total + goal.target,
        0,
      );

      const totalCompleted = weeklyGoals.reduce(
        (total, goal) =>
          total + Math.min(goal.completed, goal.target),
        0,
      );

      const percentage =
        totalTarget > 0
          ? Math.round((totalCompleted / totalTarget) * 100)
          : 0;

      return {
        week,

        progress: {
          totalGoals: weeklyGoals.length,
          totalTarget,
          totalCompleted,
          percentage,
          isComplete:
            totalTarget > 0 &&
            totalCompleted >= totalTarget,
        },

        goals: weeklyGoals,
        history,
      };
    },
    {
      isolationLevel: "repeatable read",
      accessMode: "read only",
    },
  );
}
