import { Router, type IRouter } from "express";
import { and, eq, gte, sql } from "drizzle-orm";
import { db, screenTimeTable } from "@workspace/db";
import { currentOwner } from "../lib/accounts";

const router: IRouter = Router();

const DAY_SECONDS = 86_400;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const isoDay = /^\d{4}-\d{2}-\d{2}$/;

/** The day as a date at midnight UTC, or null if it is not a real date. */
function readDay(day: unknown): string | null {
  if (typeof day !== "string" || !isoDay.test(day)) return null;
  const time = Date.parse(`${day}T00:00:00Z`);
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== day) return null;
  // The browser sends its own date, which can be a day ahead of or behind the server. Older than a year is refused.
  const now = Date.now();
  return time <= now + 2 * DAY_SECONDS * 1000 && time >= now - 400 * DAY_SECONDS * 1000 ? day : null;
}

function readEntries(body: Record<string, unknown> | undefined) {
  const entries = body?.entries;
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 60) return null;
  const out: { projectId: string; day: string; seconds: number }[] = [];
  for (const entry of entries as Record<string, unknown>[]) {
    const projectId = entry?.projectId;
    if (typeof projectId !== "string" || (projectId !== "scratch" && !uuid.test(projectId))) return null;
    const day = readDay(entry.day);
    const seconds = entry.seconds;
    if (!day || !Number.isInteger(seconds) || (seconds as number) < 1 || (seconds as number) > DAY_SECONDS) return null;
    out.push({ projectId, day, seconds: seconds as number });
  }
  return out;
}

/** Your own Studio time: one row per folder per day, for the last 400 days. */
router.get("/screen-time", async (req, res): Promise<void> => {
  const owner = currentOwner(req);
  if (!owner) { res.json([]); return; }
  const since = new Date(Date.now() - 400 * DAY_SECONDS * 1000).toISOString().slice(0, 10);
  const rows = await db.select({ projectId: screenTimeTable.projectId, day: screenTimeTable.day, seconds: screenTimeTable.seconds })
    .from(screenTimeTable).where(and(eq(screenTimeTable.ownerId, owner), gte(screenTimeTable.day, since))).limit(20_000);
  res.json(rows);
});

/** Adds time. A day never goes past 24 hours, so a stuck tab cannot fill it with nonsense. */
router.post("/screen-time", async (req, res): Promise<void> => {
  const owner = currentOwner(req);
  if (!owner) { res.status(401).json({ error: "Please refresh the page, then try again." }); return; }
  const entries = readEntries(req.body);
  if (!entries) { res.status(400).json({ error: "That screen time could not be saved." }); return; }
  for (const entry of entries) {
    await db.insert(screenTimeTable).values({ ...entry, ownerId: owner })
      .onConflictDoUpdate({
        target: [screenTimeTable.ownerId, screenTimeTable.projectId, screenTimeTable.day],
        set: { seconds: sql`least(${screenTimeTable.seconds} + excluded.seconds, ${DAY_SECONDS})`, updatedAt: new Date() },
      });
  }
  res.json({ saved: entries.length });
});

export default router;
