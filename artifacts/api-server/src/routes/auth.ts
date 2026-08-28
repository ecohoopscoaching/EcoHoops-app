import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, playerParentsTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { signToken, requireAuth } from "../middleware/auth";
import { nanoid } from "../lib/nanoid";

const router: IRouter = Router();

async function getPlayerIds(userId: string): Promise<string[]> {
  const rows = await db
    .select({ playerId: playerParentsTable.playerId })
    .from(playerParentsTable)
    .where(eq(playerParentsTable.userId, userId));
  return rows.map((r) => r.playerId);
}

// POST /auth/register
router.post("/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body as {
      name?: string;
      email?: string;
      password?: string;
    };

    if (!name?.trim() || !email?.trim() || !password) {
      res.status(400).json({ error: "name, email, and password are required" });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters" });
      return;
    }

    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase().trim()))
      .limit(1);

    if (existing.length > 0) {
      res.status(400).json({ error: "Email already in use" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = `user-${nanoid()}`;

    await db.insert(usersTable).values({
      id,
      email: email.toLowerCase().trim(),
      passwordHash,
      name: name.trim(),
      role: "parent",
    });

    const token = signToken({ userId: id, role: "parent" });
    const playerIds = await getPlayerIds(id);

    res.json({
      token,
      user: {
        id,
        email: email.toLowerCase().trim(),
        name: name.trim(),
        role: "parent",
        playerIds,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /auth/login
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    if (!email?.trim() || !password) {
      res.status(400).json({ error: "email and password are required" });
      return;
    }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase().trim()))
      .limit(1);

    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = signToken({ userId: user.id, role: user.role as "parent" | "admin" });
    const playerIds = await getPlayerIds(user.id);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        playerIds,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /auth/me
router.get("/auth/me", requireAuth, async (req, res) => {
  try {
    const { userId } = req.jwtPayload!;

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    const playerIds = await getPlayerIds(user.id);

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      playerIds,
    });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
