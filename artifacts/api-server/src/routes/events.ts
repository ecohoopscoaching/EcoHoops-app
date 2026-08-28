import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { eventsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { nanoid } from "../lib/nanoid";

const router: IRouter = Router();

function mapEvent(e: typeof eventsTable.$inferSelect) {
  return {
    id: e.id,
    teamId: e.teamId,
    type: e.type,
    title: e.title,
    date: e.date,
    time: e.time,
    location: e.location,
    address: e.address,
    arrivalNote: e.arrivalNote,
  };
}

// GET /events
router.get("/events", requireAuth, async (req, res) => {
  try {
    const { teamId } = req.query as { teamId?: string };
    const rows = teamId
      ? await db.select().from(eventsTable).where(eq(eventsTable.teamId, teamId))
      : await db.select().from(eventsTable);

    res.json(rows.map(mapEvent));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /events
router.post("/events", requireAdmin, async (req, res) => {
  try {
    const { teamId, type, title, date, time, location, address, arrivalNote } =
      req.body as {
        teamId?: string;
        type?: string;
        title?: string;
        date?: string;
        time?: string;
        location?: string;
        address?: string;
        arrivalNote?: string;
      };

    if (!teamId || !type || !title?.trim() || !date?.trim() || !time?.trim() || !location?.trim() || !address?.trim()) {
      res.status(400).json({ error: "teamId, type, title, date, time, location, and address are required" });
      return;
    }

    const validTypes = ["practice", "game", "tournament", "meeting"];
    if (!validTypes.includes(type)) {
      res.status(400).json({ error: "Invalid event type" });
      return;
    }

    const id = `evt-${nanoid()}`;
    await db.insert(eventsTable).values({
      id,
      teamId,
      type: type as "practice" | "game" | "tournament" | "meeting",
      title: title.trim(),
      date: date.trim(),
      time: time.trim(),
      location: location.trim(),
      address: address.trim(),
      arrivalNote: arrivalNote?.trim() ?? "",
    });

    const [event] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, id))
      .limit(1);

    res.status(201).json(mapEvent(event!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /events/:id
router.patch("/events/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);
    const { type, title, date, time, location, address, arrivalNote } =
      req.body as {
        type?: string;
        title?: string;
        date?: string;
        time?: string;
        location?: string;
        address?: string;
        arrivalNote?: string;
      };

    const [existing] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, id))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Event not found" });
      return;
    }

    const validTypes = ["practice", "game", "tournament", "meeting"];
    if (type !== undefined && !validTypes.includes(type)) {
      res.status(400).json({ error: "Invalid event type" });
      return;
    }

    // Reject blank values for required fields (consistent with POST validation)
    if (title !== undefined && !title.trim()) {
      res.status(400).json({ error: "title cannot be blank" });
      return;
    }
    if (date !== undefined && !date.trim()) {
      res.status(400).json({ error: "date cannot be blank" });
      return;
    }
    if (time !== undefined && !time.trim()) {
      res.status(400).json({ error: "time cannot be blank" });
      return;
    }
    if (location !== undefined && !location.trim()) {
      res.status(400).json({ error: "location cannot be blank" });
      return;
    }
    if (address !== undefined && !address.trim()) {
      res.status(400).json({ error: "address cannot be blank" });
      return;
    }

    const updates: Partial<typeof eventsTable.$inferInsert> = {};
    if (type !== undefined) updates.type = type as "practice" | "game" | "tournament" | "meeting";
    if (title !== undefined) updates.title = title.trim();
    if (date !== undefined) updates.date = date.trim();
    if (time !== undefined) updates.time = time.trim();
    if (location !== undefined) updates.location = location.trim();
    if (address !== undefined) updates.address = address.trim();
    if (arrivalNote !== undefined) updates.arrivalNote = arrivalNote.trim();

    await db.update(eventsTable).set(updates).where(eq(eventsTable.id, id));

    const [updated] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, id))
      .limit(1);

    res.json(mapEvent(updated!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /events/:id
router.delete("/events/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);

    const [existing] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, id))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Event not found" });
      return;
    }

    await db.delete(eventsTable).where(eq(eventsTable.id, id));
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
