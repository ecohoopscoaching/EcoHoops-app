import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { playersTable, playerParentsTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { nanoid } from "../lib/nanoid";

const router: IRouter = Router();

async function getParentIds(playerId: string): Promise<string[]> {
  const rows = await db
    .select({ userId: playerParentsTable.userId })
    .from(playerParentsTable)
    .where(eq(playerParentsTable.playerId, playerId));
  return rows.map((r) => r.userId);
}

async function mapPlayer(p: typeof playersTable.$inferSelect) {
  const parentIds = await getParentIds(p.id);
  return {
    id: p.id,
    name: p.name,
    teamId: p.teamId,
    jerseyNumber: p.jerseyNumber,
    position: p.position,
    parentIds,
  };
}

// GET /players
router.get("/players", requireAuth, async (req, res) => {
  try {
    const { teamId } = req.query as { teamId?: string };
    const rows = teamId
      ? await db.select().from(playersTable).where(eq(playersTable.teamId, teamId))
      : await db.select().from(playersTable);

    const players = await Promise.all(rows.map(mapPlayer));
    res.json(players);
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /players
router.post("/players", requireAdmin, async (req, res) => {
  try {
    const { name, teamId, jerseyNumber, position } = req.body as {
      name?: string;
      teamId?: string;
      jerseyNumber?: string;
      position?: string;
    };

    if (!name?.trim() || !teamId?.trim() || !jerseyNumber?.trim() || !position?.trim()) {
      res.status(400).json({ error: "name, teamId, jerseyNumber, and position are required" });
      return;
    }

    const id = `player-${nanoid()}`;
    await db.insert(playersTable).values({
      id,
      name: name.trim(),
      teamId: teamId.trim(),
      jerseyNumber: jerseyNumber.trim(),
      position: position.trim(),
    });

    const [player] = await db
      .select()
      .from(playersTable)
      .where(eq(playersTable.id, id))
      .limit(1);

    res.status(201).json(await mapPlayer(player!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /players/:id
router.patch("/players/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id);
    const { name, teamId, jerseyNumber, position } = req.body as {
      name?: string;
      teamId?: string;
      jerseyNumber?: string;
      position?: string;
    };

    const [existing] = await db
      .select()
      .from(playersTable)
      .where(eq(playersTable.id, id!))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: "Player not found" });
      return;
    }

    await db
      .update(playersTable)
      .set({
        ...(name ? { name: name.trim() } : {}),
        ...(teamId ? { teamId: teamId.trim() } : {}),
        ...(jerseyNumber ? { jerseyNumber: jerseyNumber.trim() } : {}),
        ...(position ? { position: position.trim() } : {}),
      })
      .where(eq(playersTable.id, id!));

    const [updated] = await db
      .select()
      .from(playersTable)
      .where(eq(playersTable.id, id!))
      .limit(1);

    res.json(await mapPlayer(updated!));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
