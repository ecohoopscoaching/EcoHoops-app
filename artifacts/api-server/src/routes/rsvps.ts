import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { rsvpsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

function mapRsvp(r: typeof rsvpsTable.$inferSelect) {
  return {
    eventId: r.eventId,
    playerId: r.playerId,
    userId: r.userId,
    status: r.status,
  };
}

// GET /rsvps
router.get("/rsvps", requireAuth, async (req, res) => {
  try {
    const { eventId, playerId } = req.query as {
      eventId?: string;
      playerId?: string;
    };

    let rows: (typeof rsvpsTable.$inferSelect)[];
    if (eventId && playerId) {
      rows = await db
        .select()
        .from(rsvpsTable)
        .where(and(eq(rsvpsTable.eventId, eventId), eq(rsvpsTable.playerId, playerId)));
    } else if (eventId) {
      rows = await db
        .select()
        .from(rsvpsTable)
        .where(eq(rsvpsTable.eventId, eventId));
    } else if (playerId) {
      rows = await db
        .select()
        .from(rsvpsTable)
        .where(eq(rsvpsTable.playerId, playerId));
    } else {
      rows = await db.select().from(rsvpsTable);
    }

    res.json(rows.map(mapRsvp));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /rsvps
router.put("/rsvps", requireAuth, async (req, res) => {
  try {
    const { eventId, playerId, status } = req.body as {
      eventId?: string;
      playerId?: string;
      status?: string;
    };

    if (!eventId?.trim() || !playerId?.trim() || !status?.trim()) {
      res.status(400).json({ error: "eventId, playerId, and status are required" });
      return;
    }

    const validStatuses = ["attending", "not_attending", "undecided"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: "Invalid status" });
      return;
    }

    const userId = req.jwtPayload!.userId;

    await db
      .insert(rsvpsTable)
      .values({
        eventId: eventId.trim(),
        playerId: playerId.trim(),
        userId,
        status: status as "attending" | "not_attending" | "undecided",
      })
      .onConflictDoUpdate({
        target: [rsvpsTable.eventId, rsvpsTable.playerId, rsvpsTable.userId],
        set: { status: status as "attending" | "not_attending" | "undecided" },
      });

    const [rsvp] = await db
      .select()
      .from(rsvpsTable)
      .where(
        and(
          eq(rsvpsTable.eventId, eventId.trim()),
          eq(rsvpsTable.playerId, playerId.trim()),
          eq(rsvpsTable.userId, userId),
        ),
      )
      .limit(1);

    res.json(mapRsvp(rsvp!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
