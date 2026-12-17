import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, practiceAttemptsTable } from "@workspace/db";
import { currentOwner } from "../lib/accounts";

const router: IRouter = Router();

const slug = /^[a-z0-9-]{1,60}$/;
const whole = (value: unknown, max: number): value is number => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;

function readAttempt(body: Record<string, unknown> | undefined) {
  const { problemId, topic, difficulty, passed, total, timeSpentMs, mockId, code } = body ?? {};
  if (typeof problemId !== "string" || !slug.test(problemId)) return null;
  if (typeof topic !== "string" || !topic || topic.length > 40) return null;
  if (difficulty !== "Easy" && difficulty !== "Medium" && difficulty !== "Hard") return null;
  if (!whole(passed, 100) || !whole(total, 100) || total < 1 || passed > total) return null;
  if (!whole(timeSpentMs, 24 * 3_600_000)) return null;
  if (mockId != null && (typeof mockId !== "string" || !slug.test(mockId))) return null;
  if (typeof code !== "string" || code.length > 20_000) return null;
  return { problemId, topic, difficulty, passed, total, timeSpentMs, mockId: mockId ?? null, code };
}

/** Your own practice submits, newest first. */
router.get("/practice/attempts", async (req, res): Promise<void> => {
  const owner = currentOwner(req);
  if (!owner) { res.json([]); return; }
  const attempts = await db.select().from(practiceAttemptsTable)
    .where(eq(practiceAttemptsTable.ownerId, owner)).orderBy(desc(practiceAttemptsTable.createdAt)).limit(2000);
  res.json(attempts);
});

router.post("/practice/attempts", async (req, res): Promise<void> => {
  const owner = currentOwner(req);
  if (!owner) { res.status(401).json({ error: "Please refresh the page, then try again." }); return; }
  const attempt = readAttempt(req.body);
  if (!attempt) { res.status(400).json({ error: "That attempt could not be saved." }); return; }
  const [saved] = await db.insert(practiceAttemptsTable).values({ ...attempt, ownerId: owner }).returning();
  res.status(201).json(saved);
});

export default router;
