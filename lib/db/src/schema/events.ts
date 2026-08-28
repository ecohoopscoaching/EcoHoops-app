import { pgTable, text } from "drizzle-orm/pg-core";
import { teamsTable } from "./teams";

export const eventsTable = pgTable("events", {
  id: text("id").primaryKey(),
  teamId: text("team_id")
    .notNull()
    .references(() => teamsTable.id, { onDelete: "cascade" }),
  type: text("type", {
    enum: ["practice", "game", "tournament", "meeting"],
  }).notNull(),
  title: text("title").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  address: text("address").notNull(),
  arrivalNote: text("arrival_note").notNull().default(""),
});

export type InsertEvent = typeof eventsTable.$inferInsert;
export type Event = typeof eventsTable.$inferSelect;
