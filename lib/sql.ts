// Server only. The same few database actions, in two places:
// online (Turso) when its address is set, as on Vercel, or in a file on this computer.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient } from "@libsql/client/http";

type Value = string | number | null;
export type Statement = { sql: string; args?: Value[] };
export type Result = { rows: Record<string, unknown>[]; changes: number };
export type Sql = {
  /** Runs the statements in order. If one fails, none of them are saved. */
  batch: (statements: Statement[]) => Promise<Result[]>;
};

function openOnline(url: string): Sql {
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  return {
    batch: async (statements) => {
      const results = await client.batch(
        statements.map(({ sql, args = [] }) => ({ sql, args })),
        "write",
      );
      return results.map((r) => ({
        rows: r.rows.map((row) => Object.fromEntries(r.columns.map((name, i) => [name, row[i]]))),
        changes: r.rowsAffected,
      }));
    },
  };
}

async function openFile(file: string): Promise<Sql> {
  const { DatabaseSync } = await import("node:sqlite");
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA busy_timeout = 5000");
  return {
    batch: async (statements) => {
      db.exec("BEGIN IMMEDIATE");
      try {
        const results = statements.map(({ sql, args = [] }) => {
          const statement = db.prepare(sql);
          if (statement.columns().length) return { rows: statement.all(...args), changes: 0 };
          return { rows: [], changes: Number(statement.run(...args).changes) };
        });
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}

export async function openSql(): Promise<Sql> {
  const url = process.env.TURSO_DATABASE_URL;
  if (url) return openOnline(url);
  if (process.env.VERCEL)
    throw new Error("No online database. Connect a Turso database to this Vercel project, then redeploy.");
  return openFile(process.env.MEETINGS_DB ?? join(process.cwd(), "data", "meetings.db"));
}
