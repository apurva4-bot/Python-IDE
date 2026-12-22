import pg from "pg";

// A one-time move to a new database. Render's free Postgres is deleted 30 days after it is made,
// so pyDE moves to one that doesn't expire (Neon). While OLD_DATABASE_URL is set, the server copies
// every table from it into DATABASE_URL before it starts, but only if the new database is still
// empty, so it never copies twice. The tables already exist by then: drizzle-kit makes them first
// (see the Dockerfile). Everything goes in one transaction, so a failed copy leaves nothing behind.

export type Moved =
  | { copied: false; reason: string }
  | { copied: true; rows: Record<string, number>; megabytes: number };

const q = (name: string) => `"${name.replace(/"/g, '""')}"`;
const BATCH_BYTES = 8 * 1024 * 1024;
const NEW_DATABASE_LIMIT = 950 * 1024 * 1024; // Neon's free plan holds 1 GB

async function tablesOf(client: pg.Client): Promise<string[]> {
  const { rows } = await client.query<{ name: string }>(
    `SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name`,
  );
  return rows.map((row) => row.name);
}

/** Parents before children, so every foreign key finds its row. */
async function inOrder(client: pg.Client, names: string[]): Promise<string[]> {
  const { rows } = await client.query<{ child: string; parent: string }>(
    `SELECT child.relname AS child, parent.relname AS parent
       FROM pg_constraint c
       JOIN pg_class child ON child.oid = c.conrelid
       JOIN pg_class parent ON parent.oid = c.confrelid
       JOIN pg_namespace n ON n.oid = child.relnamespace
      WHERE c.contype = 'f' AND n.nspname = 'public'`,
  );
  const parents = new Map(names.map((name) => [name, new Set<string>()]));
  for (const { child, parent } of rows) if (child !== parent && parents.has(child) && parents.has(parent)) parents.get(child)!.add(parent);
  const order: string[] = [];
  const placed = new Set<string>();
  const place = (name: string, path: Set<string>) => {
    if (placed.has(name)) return;
    if (path.has(name)) throw new Error(`Tables refer to each other in a loop at ${name}`);
    path.add(name);
    for (const parent of parents.get(name)!) place(parent, path);
    path.delete(name);
    placed.add(name);
    order.push(name);
  };
  for (const name of names) place(name, new Set());
  return order;
}

async function columnsOf(client: pg.Client, table: string, writable: boolean): Promise<string[]> {
  const { rows } = await client.query<{ name: string }>(
    `SELECT a.attname AS name
       FROM pg_attribute a
       JOIN pg_class c ON c.oid = a.attrelid
       JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relname = $1 AND a.attnum > 0 AND NOT a.attisdropped
        AND ($2::boolean = false OR a.attgenerated = '')
      ORDER BY a.attnum`,
    [table, writable],
  );
  return rows.map((row) => row.name);
}

const hasRows = async (client: pg.Client, table: string) =>
  (await client.query(`SELECT 1 FROM ${q(table)} LIMIT 1`)).rowCount! > 0;

export async function moveDatabase(): Promise<Moved | null> {
  const from = process.env.OLD_DATABASE_URL;
  const to = process.env.DATABASE_URL;
  if (!from || !to) return null;
  if (from === to) return { copied: false, reason: "OLD_DATABASE_URL is the same database as DATABASE_URL" };

  const source = new pg.Client({ connectionString: from });
  const target = new pg.Client({ connectionString: to });
  await source.connect();
  try {
    await target.connect();
    const targetTables = await tablesOf(target);
    for (const table of targetTables) {
      if (await hasRows(target, table)) return { copied: false, reason: `the new database already has data (${table}), so it was not copied again` };
    }
    // One snapshot of the old database, so rows saved meanwhile can't be half-copied.
    await source.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const { rows: [{ size }] } = await source.query<{ size: string }>("SELECT pg_database_size(current_database())::bigint AS size");
    if (Number(size) > NEW_DATABASE_LIMIT) throw new Error(`The old database is ${Math.round(Number(size) / 2 ** 20)} MB, too big for the new one's free 1 GB`);
    const sourceTables = new Set(await tablesOf(source));
    let any = false;
    for (const table of sourceTables) if (await hasRows(source, table)) { any = true; break; }
    if (!any) { await source.query("COMMIT"); return { copied: false, reason: "the old database is empty" }; }

    const copied: Record<string, number> = {};
    await target.query("BEGIN");
    try {
      for (const table of await inOrder(target, targetTables)) {
        if (!sourceTables.has(table)) continue;
        const have = new Set(await columnsOf(source, table, false));
        const columns = (await columnsOf(target, table, true)).filter((column) => have.has(column)).map(q).join(", ");
        const { rows: [{ count, bytes }] } = await source.query<{ count: number; bytes: string }>(
          `SELECT count(*)::int AS count, pg_total_relation_size($1::regclass)::bigint AS bytes FROM ${q(table)}`,
          [table],
        );
        const batch = count ? Math.min(1000, Math.max(1, Math.floor(BATCH_BYTES / Math.max(1, Number(bytes) / count)))) : 0;
        for (let offset = 0; offset < count; offset += batch) {
          const { rows: [{ json }] } = await source.query<{ json: string }>(
            `SELECT coalesce(json_agg(t), '[]')::text AS json FROM (SELECT ${columns} FROM ${q(table)} ORDER BY ctid LIMIT ${batch} OFFSET ${offset}) t`,
          );
          await target.query(
            `INSERT INTO ${q(table)} (${columns}) OVERRIDING SYSTEM VALUE SELECT ${columns} FROM json_populate_recordset(NULL::${q(table)}, $1::json)`,
            [json],
          );
        }
        const { rows: [{ now }] } = await target.query<{ now: number }>(`SELECT count(*)::int AS now FROM ${q(table)}`);
        if (now !== count) throw new Error(`${table}: copied ${now} of ${count} rows`);
        copied[table] = count;
      }
      // Counters for numbered ids carry on after the copied rows.
      const { rows: counters } = await target.query<{ table: string; column: string }>(
        `SELECT table_name AS table, column_name AS column FROM information_schema.columns
          WHERE table_schema = 'public' AND (column_default LIKE 'nextval(%' OR is_identity = 'YES')`,
      );
      for (const { table, column } of counters) {
        await target.query(
          `SELECT setval(pg_get_serial_sequence($1, $2), coalesce((SELECT max(${q(column)}) FROM ${q(table)}), 0) + 1, false)`,
          [q(table), column],
        );
      }
      await target.query("COMMIT");
    } catch (error) {
      await target.query("ROLLBACK").catch(() => undefined);
      throw error;
    }
    await source.query("COMMIT");
    return { copied: true, rows: copied, megabytes: Math.round(Number(size) / 2 ** 20) };
  } finally {
    await source.end().catch(() => undefined);
    await target.end().catch(() => undefined);
  }
}
