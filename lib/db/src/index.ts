import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// Neon pauses the database after 5 quiet minutes and closes its connections. A closed idle
// connection must not stop the server: the pool opens a new one for the next query.
pool.on("error", (error) => console.error("Database connection closed:", error.message));
export const db = drizzle(pool, { schema });

export * from "./schema";
export { moveDatabase, type Moved } from "./move";
