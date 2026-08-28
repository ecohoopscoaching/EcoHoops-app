import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { teamsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middleware/auth";

const router: IRouter = Router();

// GET /teams
router.get("/teams", requireAuth, async (_req, res) => {
  try {
    const teams = await db.select().from(teamsTable);
    res.json(teams.map(mapTeam));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /teams/:id
router.get("/teams/:id", requireAuth, async (req, res) => {
  try {
    const [team] = await db
      .select()
      .from(teamsTable)
      .where(eq(teamsTable.id, String(req.params.id)))
      .limit(1);

    if (!team) {
      res.status(404).json({ error: "Team not found" });
      return;
    }
    res.json(mapTeam(team));
  } catch {
    res.status(500).json({ error: "Internal server error" });
  }
});

function mapTeam(t: typeof teamsTable.$inferSelect) {
  return {
    id: t.id,
    name: t.name,
    coachName: t.coachName,
    coachEmail: t.coachEmail,
    season: t.season,
    ageGroup: t.ageGroup,
    colorHex: t.colorHex,
  };
}

export default router;
