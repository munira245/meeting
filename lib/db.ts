// Server only: every booking lives in one shared SQLite file.
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { sampleMeetings, type Meeting, type MeetingInput, type Meetings, type SlotId } from "./schedule";

export type SaveResult = "ok" | "taken" | "missing";

const store = globalThis as typeof globalThis & { meetingsDb?: DatabaseSync };

function open() {
  const file = process.env.MEETINGS_DB ?? join(process.cwd(), "data", "meetings.db");
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE");
  const { user_version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
  if (user_version === 0) {
    // UNIQUE on slot (venue + day + hour) is what makes double booking impossible.
    db.exec(`CREATE TABLE meetings (
      id TEXT PRIMARY KEY,
      slot TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      request TEXT NOT NULL
    ) STRICT`);
    for (const [slot, m] of Object.entries(sampleMeetings)) insert(db, { slot: slot as SlotId, ...m });
    db.exec("PRAGMA user_version = 1");
  }
  db.exec("COMMIT");
  return db;
}

const getDb = () => (store.meetingsDb ??= open());

function insert(db: DatabaseSync, m: MeetingInput) {
  db.prepare("INSERT INTO meetings (id, slot, name, department, request) VALUES (?, ?, ?, ?, ?)").run(
    randomUUID(),
    m.slot,
    JSON.stringify(m.name),
    JSON.stringify(m.department),
    JSON.stringify(m.request),
  );
}

const SQLITE_CONSTRAINT_UNIQUE = 2067;

function unlessTaken(write: () => SaveResult): SaveResult {
  try {
    return write();
  } catch (error) {
    if ((error as { errcode?: number }).errcode === SQLITE_CONSTRAINT_UNIQUE) return "taken";
    throw error;
  }
}

export function listMeetings(): Meetings {
  const rows = getDb().prepare("SELECT id, slot, name, department, request FROM meetings").all() as {
    id: string;
    slot: SlotId;
    name: string;
    department: string;
    request: string;
  }[];
  const result: Meetings = {};
  for (const row of rows) {
    result[row.slot] = {
      id: row.id,
      name: JSON.parse(row.name),
      department: JSON.parse(row.department),
      request: JSON.parse(row.request),
    } satisfies Meeting;
  }
  return result;
}

export const addMeeting = (m: MeetingInput) =>
  unlessTaken(() => {
    insert(getDb(), m);
    return "ok";
  });

export const updateMeeting = (id: string, m: MeetingInput) =>
  unlessTaken(() => {
    const { changes } = getDb()
      .prepare("UPDATE meetings SET slot = ?, name = ?, department = ?, request = ? WHERE id = ?")
      .run(m.slot, JSON.stringify(m.name), JSON.stringify(m.department), JSON.stringify(m.request), id);
    return changes ? "ok" : "missing";
  });

export function removeMeeting(id: string): SaveResult {
  const { changes } = getDb().prepare("DELETE FROM meetings WHERE id = ?").run(id);
  return changes ? "ok" : "missing";
}
