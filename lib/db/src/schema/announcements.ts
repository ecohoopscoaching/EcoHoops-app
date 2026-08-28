import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { teamsTable } from "./teams";

export const announcementsTable = pgTable("announcements", {
  id: text("id").primaryKey(),
  teamId: text("team_id")
    .notNull()
    .references(() => teamsTable.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  authorName: text("author_name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type InsertAnnouncement = typeof announcementsTable.$inferInsert;
export type Announcement = typeof announcementsTable.$inferSelect;
