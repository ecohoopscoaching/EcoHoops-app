import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { announcementsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { nanoid } from "../lib/nanoid";

const router: IRouter = Router();

function mapAnnouncement(a: typeof announcementsTable.$inferSelect) {
  return {
    id: a.id,
    teamId: a.teamId,
    content: a.content,
    authorName: a.authorName,
    createdAt: a.createdAt.toISOString(),
  };
}

// GET /announcements
router.get("/announcements", requireAuth, async (req, res) => {
  try {
    const { teamId } = req.query as { teamId?: string };
    const rows = teamId
      ? await db.select().from(announcementsTable).where(eq(announcementsTable.teamId, teamId))
      : await db.select().from(announcementsTable);

    res.json(rows.map(mapAnnouncement));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /announcements
router.post("/announcements", requireAdmin, async (req, res) => {
  try {
    const { teamId, content, authorName } = req.body as {
      teamId?: string;
      content?: string;
      authorName?: string;
    };

    if (!teamId?.trim() || !content?.trim() || !authorName?.trim()) {
      res.status(400).json({ error: "teamId, content, and authorName are required" });
      return;
    }

    const id = `ann-${nanoid()}`;
    const now = new Date();

    await db.insert(announcementsTable).values({
      id,
      teamId: teamId.trim(),
      content: content.trim(),
      authorName: authorName.trim(),
      createdAt: now,
    });

    const [ann] = await db
      .select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, id))
      .limit(1);

    res.status(201).json(mapAnnouncement(ann!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /announcements/:id
router.patch("/announcements/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);
    const { content } = req.body as { content?: string };

    if (content !== undefined && !content.trim()) {
      res.status(400).json({ error: "content cannot be blank" });
      return;
    }

    const [existing] = await db
      .select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, id))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Announcement not found" });
      return;
    }

    const updates: Partial<typeof announcementsTable.$inferInsert> = {};
    if (content !== undefined) updates.content = content.trim();

    await db.update(announcementsTable).set(updates).where(eq(announcementsTable.id, id));

    const [updated] = await db
      .select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, id))
      .limit(1);

    res.json(mapAnnouncement(updated!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /announcements/:id
router.delete("/announcements/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);

    const [existing] = await db
      .select()
      .from(announcementsTable)
      .where(eq(announcementsTable.id, id))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Announcement not found" });
      return;
    }

    await db.delete(announcementsTable).where(eq(announcementsTable.id, id));
    res.status(204).send();
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
