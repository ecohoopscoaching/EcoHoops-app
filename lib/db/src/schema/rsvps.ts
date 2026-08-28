import { pgTable, text, primaryKey } from "drizzle-orm/pg-core";
import { eventsTable } from "./events";
import { playersTable } from "./players";
import { usersTable } from "./users";

export const rsvpsTable = pgTable(
  "rsvps",
  {
    eventId: text("event_id")
      .notNull()
      .references(() => eventsTable.id, { onDelete: "cascade" }),
    playerId: text("player_id")
      .notNull()
      .references(() => playersTable.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    status: text("status", {
      enum: ["attending", "not_attending", "undecided"],
    })
      .notNull()
      .default("undecided"),
  },
  (t) => [primaryKey({ columns: [t.eventId, t.playerId, t.userId] })],
);

export type InsertRsvp = typeof rsvpsTable.$inferInsert;
export type Rsvp = typeof rsvpsTable.$inferSelect;
