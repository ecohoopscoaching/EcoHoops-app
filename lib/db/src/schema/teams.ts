import { pgTable, text } from "drizzle-orm/pg-core";

export const teamsTable = pgTable("teams", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  coachName: text("coach_name").notNull(),
  coachEmail: text("coach_email").notNull(),
  season: text("season").notNull(),
  ageGroup: text("age_group").notNull(),
  colorHex: text("color_hex").notNull(),
});

export type InsertTeam = typeof teamsTable.$inferInsert;
export type Team = typeof teamsTable.$inferSelect;
