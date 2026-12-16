import { Router, type IRouter, type Request } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  bearerToken, clerkConfigured, createSession, currentUserId, deleteSession, findUser, hashPassword, verifyPassword,
} from "../lib/accounts";

const router: IRouter = Router();
// Keep in step with the cats in artifacts/pyde/src/components/cat-avatar.tsx
const avatars = new Set(["ginger", "midnight", "siamese", "calico", "smoky", "tuxedo", "snow", "tabby"]);

// Simple per-address limit on password guessing and bulk sign-ups.
const WINDOW_MS = 15 * 60_000;
const attempts = new Map<string, { count: number; resetAt: number }>();
function tooMany(req: Request, action: string, limit: number): boolean {
  const now = Date.now();
  if (attempts.size > 5_000) for (const [key, entry] of attempts) if (entry.resetAt < now) attempts.delete(key);
  const key = `${action}:${req.ip}`;
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  return ++entry.count > limit;
}

// People sign up with a Gmail address, kept in the username column. Accounts made before that
// still have a plain username: it keeps working until they add their Gmail (PATCH /auth/me).
// Google's own rules: 6 to 30 letters, numbers or single dots, with no dot at either end.
const isGmail = (value: string) => /^(?=.{6,30}@)[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/.test(value);
const GMAIL_ERROR = "Enter your full Gmail address, like yourname@gmail.com.";

function readCredentials(body: unknown): { username: string; password: string } | null {
  const { username, password } = (body ?? {}) as Record<string, unknown>;
  if (typeof username !== "string" || typeof password !== "string" || password.length > 200) return null;
  return { username: username.trim().toLowerCase(), password };
}

if (!clerkConfigured) {
  router.post("/auth/signup", async (req, res): Promise<void> => {
    const input = readCredentials(req.body);
    if (!input || !isGmail(input.username)) {
      res.status(400).json({ error: GMAIL_ERROR });
      return;
    }
    if (input.password.length < 8) {
      res.status(400).json({ error: "Use at least 8 characters for your password." });
      return;
    }
    if (tooMany(req, "signup", 10)) {
      res.status(429).json({ error: "Too many tries. Please wait 15 minutes." });
      return;
    }
    const avatar = avatars.has(req.body.avatar) ? String(req.body.avatar) : "ginger";
    const [user] = await db.insert(usersTable)
      .values({ username: input.username, passwordHash: await hashPassword(input.password), avatar })
      .onConflictDoNothing()
      .returning({ id: usersTable.id, username: usersTable.username, avatar: usersTable.avatar });
    if (!user) {
      res.status(409).json({ error: "That Gmail address already has an account. Log in instead." });
      return;
    }
    res.status(201).json({ token: await createSession(user.id), user });
  });

  router.post("/auth/login", async (req, res): Promise<void> => {
    if (tooMany(req, "login", 15)) {
      res.status(429).json({ error: "Too many tries. Please wait 15 minutes." });
      return;
    }
    const input = readCredentials(req.body);
    const [user] = input ? await db.select().from(usersTable).where(eq(usersTable.username, input.username)) : [];
    if (!input || !await verifyPassword(input.password, user?.passwordHash) || !user) {
      res.status(401).json({ error: "Wrong Gmail address or password. Type the whole address, ending in @gmail.com." });
      return;
    }
    res.json({ token: await createSession(user.id), user: { id: user.id, username: user.username, avatar: user.avatar } });
  });

  router.post("/auth/logout", async (req, res): Promise<void> => {
    const token = bearerToken(req);
    if (token) await deleteSession(token);
    res.sendStatus(204);
  });

  router.get("/auth/me", async (req, res): Promise<void> => {
    const userId = currentUserId(req);
    const user = userId ? await findUser(userId) : undefined;
    if (!user) {
      res.status(401).json({ error: "Not logged in." });
      return;
    }
    res.json(user);
  });

  router.patch("/auth/me", async (req, res): Promise<void> => {
    const userId = currentUserId(req);
    if (!userId) {
      res.status(401).json({ error: "Not logged in." });
      return;
    }
    if (req.body?.username !== undefined) {
      if (tooMany(req, "login", 15)) {
        res.status(429).json({ error: "Too many tries. Please wait 15 minutes." });
        return;
      }
      const input = readCredentials(req.body);
      if (!input || !isGmail(input.username)) {
        res.status(400).json({ error: GMAIL_ERROR });
        return;
      }
      const [account] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
      if (!await verifyPassword(input.password, account?.passwordHash)) {
        res.status(403).json({ error: "That is not your pyDE password." });
        return;
      }
      const [taken] = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.username, input.username));
      if (taken && taken.id !== userId) {
        res.status(409).json({ error: "That Gmail address already has an account." });
        return;
      }
      const [user] = await db.update(usersTable).set({ username: input.username }).where(eq(usersTable.id, userId))
        .returning({ id: usersTable.id, username: usersTable.username, avatar: usersTable.avatar });
      res.json(user);
      return;
    }
    if (!avatars.has(req.body?.avatar)) {
      res.status(400).json({ error: "Choose one of the cats." });
      return;
    }
    const [user] = await db.update(usersTable).set({ avatar: req.body.avatar }).where(eq(usersTable.id, userId))
      .returning({ id: usersTable.id, username: usersTable.username, avatar: usersTable.avatar });
    res.json(user);
  });
}

export default router;
