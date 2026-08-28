import { db } from "@workspace/db";
import {
  usersTable,
  teamsTable,
  playersTable,
  playerParentsTable,
  eventsTable,
  announcementsTable,
} from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { logger } from "./logger";

const GREEN = "team-green";
const GOLD = "team-gold";

export async function seedDemoData() {
  // Check if already seeded
  const existing = await db.select().from(teamsTable).limit(1);
  if (existing.length > 0) return;

  logger.info("Seeding demo data...");

  const passwordHash = await bcrypt.hash("demo123", 10);

  // Insert users
  await db.insert(usersTable).values([
    {
      id: "user-admin-1",
      email: "admin@ecohoops.ca",
      passwordHash,
      name: "Coach David Park",
      role: "admin",
    },
    {
      id: "user-parent-1",
      email: "parent@ecohoops.ca",
      passwordHash,
      name: "Sarah Johnson",
      role: "parent",
    },
  ]).onConflictDoNothing();

  // Insert teams
  await db.insert(teamsTable).values([
    {
      id: GREEN,
      name: "EcoHoops Navy",
      coachName: "Coach David Park",
      coachEmail: "admin@ecohoops.ca",
      season: "2026 Summer",
      ageGroup: "U12",
      colorHex: "#003366",
    },
    {
      id: GOLD,
      name: "EcoHoops Blue",
      coachName: "Coach Maria Santos",
      coachEmail: "maria@ecohoops.ca",
      season: "2026 Summer",
      ageGroup: "U14",
      colorHex: "#97B3D2",
    },
  ]).onConflictDoNothing();

  // Insert players
  await db.insert(playersTable).values([
    { id: "player-1", name: "Marcus Johnson", teamId: GREEN, jerseyNumber: "14", position: "Forward" },
    { id: "player-2", name: "Ava Johnson", teamId: GOLD, jerseyNumber: "7", position: "Point Guard" },
    { id: "player-3", name: "Jordan Lee", teamId: GREEN, jerseyNumber: "3", position: "Center" },
    { id: "player-4", name: "Alex Chen", teamId: GOLD, jerseyNumber: "21", position: "Small Forward" },
    { id: "player-5", name: "Tyler Brooks", teamId: GREEN, jerseyNumber: "8", position: "Point Guard" },
    { id: "player-6", name: "Emma Wilson", teamId: GOLD, jerseyNumber: "11", position: "Power Forward" },
    { id: "player-7", name: "Noah Kim", teamId: GREEN, jerseyNumber: "5", position: "Shooting Guard" },
    { id: "player-8", name: "Sophia Martinez", teamId: GOLD, jerseyNumber: "23", position: "Center" },
  ]).onConflictDoNothing();

  // Link parent to players
  await db.insert(playerParentsTable).values([
    { playerId: "player-1", userId: "user-parent-1" },
    { playerId: "player-2", userId: "user-parent-1" },
  ]).onConflictDoNothing();

  // Insert events
  await db.insert(eventsTable).values([
    { id: "evt-1", teamId: GREEN, type: "practice", title: "Tuesday Practice", date: "2026-08-04", time: "6:00 PM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Arrive 10 min early for warm-up." },
    { id: "evt-2", teamId: GREEN, type: "game", title: "vs. North Shore Ballers", date: "2026-08-08", time: "2:00 PM", location: "Pacific Coliseum", address: "100 N Renfrew St, Vancouver, BC", arrivalNote: "Arrive by 1:15 PM. Wear green jerseys." },
    { id: "evt-3", teamId: GREEN, type: "practice", title: "Tuesday Practice", date: "2026-08-11", time: "6:00 PM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Focus on shooting drills." },
    { id: "evt-4", teamId: GREEN, type: "practice", title: "Saturday Skills Clinic", date: "2026-08-15", time: "10:00 AM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Parents welcome to watch." },
    { id: "evt-5", teamId: GREEN, type: "game", title: "vs. Burnaby Eagles", date: "2026-08-22", time: "1:00 PM", location: "Bonsor Recreation Complex", address: "6550 Bonsor Ave, Burnaby, BC", arrivalNote: "Team photos before game. Arrive by 12:15 PM in full uniform." },
    { id: "evt-6", teamId: GREEN, type: "tournament", title: "Summer Classic Tournament", date: "2026-08-29", time: "8:00 AM", location: "UBC Thunderbird Arena", address: "6066 University Blvd, Vancouver, BC", arrivalNote: "All-day event. Bring snacks and extra water. Ends ~6 PM." },
    { id: "evt-7", teamId: GOLD, type: "practice", title: "Thursday Practice", date: "2026-08-06", time: "5:30 PM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Arrive 10 min early. Full uniform required." },
    { id: "evt-8", teamId: GOLD, type: "game", title: "vs. Richmond Rockets", date: "2026-08-10", time: "11:00 AM", location: "Richmond Olympic Oval", address: "6111 River Rd, Richmond, BC", arrivalNote: "Away game. Arrive by 10:15 AM. Wear gold jerseys." },
    { id: "evt-9", teamId: GOLD, type: "practice", title: "Thursday Practice", date: "2026-08-13", time: "5:30 PM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Defence drills this week." },
    { id: "evt-10", teamId: GOLD, type: "meeting", title: "Team Parent Meeting", date: "2026-08-18", time: "7:00 PM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Parents only. Season schedule and tournament discussed." },
    { id: "evt-11", teamId: GOLD, type: "game", title: "vs. Delta Thunder", date: "2026-08-24", time: "3:00 PM", location: "Ladner Leisure Centre", address: "4600 Clarence Taylor Crescent, Delta, BC", arrivalNote: "Arrive by 2:15 PM." },
    { id: "evt-12", teamId: GOLD, type: "practice", title: "Thursday Practice", date: "2026-08-27", time: "5:30 PM", location: "EcoHoops Training Centre", address: "1234 Sport Ave, Vancouver, BC", arrivalNote: "Final practice before tournament." },
  ]).onConflictDoNothing();

  // Insert announcements
  await db.insert(announcementsTable).values([
    { id: "ann-1", teamId: GREEN, content: "Great energy at practice this week! Reminder to bring your water bottles to Saturday's game. Looking forward to a strong performance against North Shore Ballers. Go Green!", authorName: "Coach David Park", createdAt: new Date("2026-07-30T18:00:00Z") },
    { id: "ann-2", teamId: GREEN, content: "Team photos will be taken before the Aug 22nd game vs. Burnaby Eagles. Please arrive in your full uniform at least 30 minutes early. Photos will be shared with all families.", authorName: "Coach David Park", createdAt: new Date("2026-07-28T10:00:00Z") },
    { id: "ann-3", teamId: GOLD, content: "Reminder: No practice on August 3rd due to the long weekend. Regular Thursday practice resumes August 6th. Have a great long weekend!", authorName: "Coach Maria Santos", createdAt: new Date("2026-07-31T09:00:00Z") },
    { id: "ann-4", teamId: GOLD, content: "Congratulations to Ava (#7) for being voted team captain by her teammates! She's been an incredible leader both on and off the court this season.", authorName: "Coach Maria Santos", createdAt: new Date("2026-07-25T14:00:00Z") },
  ]).onConflictDoNothing();

  logger.info("Demo data seeded successfully");
}
