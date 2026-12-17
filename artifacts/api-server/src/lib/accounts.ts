import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { Request, RequestHandler } from "express";
import { and, eq, gt, sql, type SQL } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { getAuth } from "@clerk/express";
import { db, sessionsTable, usersTable } from "@workspace/db";

/** When Clerk is configured it handles sign-in and the built-in accounts are off. */
export const clerkConfigured = Boolean(process.env.CLERK_SECRET_KEY);

export const SESSION_DAYS = 30;
const requestUsers = new WeakMap<Request, string>();

const deriveKey = (password: string, salt: Buffer) => new Promise<Buffer>((resolve, reject) => {
  scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key));
});

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await deriveKey(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string | undefined): Promise<boolean> {
  // Do the same work for unknown users so response time does not reveal which names exist.
  const [salt, hash] = (stored ?? `${"0".repeat(32)}:${"0".repeat(128)}`).split(":");
  const key = await deriveKey(password, Buffer.from(salt, "hex"));
  return timingSafeEqual(key, Buffer.from(hash, "hex")) && Boolean(stored);
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function bearerToken(req: Request): string | null {
  return /^Bearer (\S+)$/i.exec(req.headers.authorization ?? "")?.[1] ?? null;
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await db.insert(sessionsTable).values({
    tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000),
  });
  return token;
}

export async function deleteSession(token: string): Promise<void> {
  await db.delete(sessionsTable).where(eq(sessionsTable.tokenHash, hashToken(token)));
}

/** Resolves the session token. A bad or expired token is refused, never treated as a guest. */
export const loadUser: RequestHandler = async (req, res, next) => {
  const token = clerkConfigured ? null : bearerToken(req);
  if (token) {
    const [session] = await db.select({ userId: sessionsTable.userId }).from(sessionsTable)
      .where(and(eq(sessionsTable.tokenHash, hashToken(token)), gt(sessionsTable.expiresAt, new Date())));
    if (!session) {
      res.status(401).json({ error: "Your session has ended. Please log in again." });
      return;
    }
    requestUsers.set(req, session.userId);
  }
  next();
};

export function currentUserId(req: Request): string | null {
  return clerkConfigured ? getAuth(req).userId ?? null : requestUsers.get(req) ?? null;
}

/**
 * Who owns what this request saves: the logged-in user, or for a guest the random key their
 * browser keeps (sent as X-Pyde-Guest). The key is hashed, so a row's owner never reveals it.
 */
export function currentOwner(req: Request): string | null {
  return currentUserId(req) ?? guestOwner(req);
}

/** The guest space of this browser, even when someone is logged in on it. */
export function guestOwner(req: Request): string | null {
  const key = req.headers["x-pyde-guest"];
  return typeof key === "string" && /^[a-f0-9]{32,64}$/.test(key)
    ? `guest:${createHash("sha256").update(key).digest("hex").slice(0, 40)}`
    : null;
}

/** Everyone sees only their own rows: a guest's work stays in their browser's guest space. */
export function visibleTo(req: Request, ownerColumn: PgColumn): SQL {
  const owner = currentOwner(req);
  return owner ? eq(ownerColumn, owner) : sql`false`;
}

export async function findUser(id: string) {
  const [user] = await db.select({ id: usersTable.id, username: usersTable.username, avatar: usersTable.avatar })
    .from(usersTable).where(eq(usersTable.id, id));
  return user;
}
