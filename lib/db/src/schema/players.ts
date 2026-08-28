import { pgTable, text, primaryKey } from "drizzle-orm/pg-core";
import { teamsTable } from "./teams";
import { usersTable } from "./users";

export const playersTable = pgTable("players", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  teamId: text("team_id")
    .notNull()
    .references(() => teamsTable.id, { onDelete: "cascade" }),
  jerseyNumber: text("jersey_number").notNull(),
  position: text("position").notNull(),
});

export const playerParentsTable = pgTable(
  "player_parents",
  {
    playerId: text("player_id")
      .notNull()
      .references(() => playersTable.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.userId] })],
);

export type InsertPlayer = typeof playersTable.$inferInsert;
export type Player = typeof playersTable.$inferSelect;

export type InsertPlayerParent = typeof playerParentsTable.$inferInsert;
