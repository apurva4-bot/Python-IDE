import { moveDatabase } from "@workspace/db";
import app from "./app";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

// Copies the old database into a new, empty one first, once (see lib/db/src/move.ts). If that
// fails the server doesn't start, so nothing is saved into a half-filled database; on Render the
// running version then keeps going on the old database.
try {
  const moved = await moveDatabase();
  if (moved) logger.info(moved, moved.copied ? "Copied the old database into the new one" : "Database not copied");
} catch (err) {
  logger.error({ err }, "Could not copy the old database into the new one");
  process.exit(1);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
