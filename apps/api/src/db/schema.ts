import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  date,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";

import { sql } from "drizzle-orm";
import { user } from "./auth-schema";

export * from "./auth-schema";

export const goals = pgTable(
  "goals",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),

    title: text("title").notNull(),

    target: integer("target").notNull(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),

    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("goals_user_id_idx").on(table.userId),

    uniqueIndex("goals_user_title_unique")
      .on(table.userId, sql`lower(trim(${table.title}))`)
      .where(sql`${table.deletedAt} IS NULL`),

    check(
      "goals_target_range",
      sql`${table.target} BETWEEN 1 AND 7`,
    ),

    check(
      "goals_title_not_empty",
      sql`length(trim(${table.title})) > 0`,
    ),
  ],
);

export const completions = pgTable(
  "completions",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    goalId: uuid("goal_id")
      .notNull()
      .references(() => goals.id, { onDelete: "cascade" }),

    completionDate: date("completion_date", {
      mode: "string",
    }).notNull(),

    completedAt: timestamp("completed_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("completions_goal_date_unique").on(
      table.goalId,
      table.completionDate,
    ),

    index("completions_date_idx").on(table.completionDate),
  ],
);

export type Goal = typeof goals.$inferSelect;
export type NewGoal = typeof goals.$inferInsert;
export type Completion = typeof completions.$inferSelect;
