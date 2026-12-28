// Server only: every booking lives in one shared SQLite file.
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { sampleQuestions } from "./questions";
import { datedSlot, sampleMeetings, type Meeting, type MeetingInput, type Meetings, type SlotId } from "./schedule";

export type SaveResult = "ok" | "taken" | "missing";

const store = globalThis as typeof globalThis & { meetingsDb?: { version: number; db: DatabaseSync } };

const VERSION = 5;

function open() {
  const file = process.env.MEETINGS_DB ?? join(process.cwd(), "data", "meetings.db");
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE");
  const { user_version } = db.prepare("PRAGMA user_version").get() as { user_version: number };
  if (user_version < 1) {
    // UNIQUE on slot (venue + day + hour) is what makes double booking impossible.
    db.exec(`CREATE TABLE meetings (
      id TEXT PRIMARY KEY,
      slot TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      request TEXT NOT NULL
    ) STRICT`);
  }
  if (user_version < 2) {
    db.exec("ALTER TABLE meetings ADD COLUMN urgent INTEGER NOT NULL DEFAULT 0; PRAGMA user_version = 2");
  }
  if (user_version < 3) {
    // Older meetings have no value here, so it starts as empty text.
    db.exec(`ALTER TABLE meetings ADD COLUMN meet_with TEXT NOT NULL DEFAULT '""'; PRAGMA user_version = 3`);
  }
  if (user_version < 4) {
    db.exec(`CREATE TABLE questions (
      id INTEGER PRIMARY KEY,
      from_department TEXT NOT NULL,
      to_department TEXT NOT NULL,
      moved_from TEXT,
      question TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'meeting', 'done'))
    ) STRICT;
    CREATE TABLE responses (
      id INTEGER PRIMARY KEY,
      question_id INTEGER NOT NULL REFERENCES questions (id),
      department TEXT NOT NULL,
      text TEXT NOT NULL
    ) STRICT;
    PRAGMA user_version = 4`);
    for (const q of sampleQuestions) {
      const to = JSON.stringify(q.to);
      const { lastInsertRowid } = db
        .prepare("INSERT INTO questions (from_department, to_department, question, status) VALUES (?, ?, ?, ?)")
        .run(JSON.stringify(q.from), to, JSON.stringify(q.question), q.status ?? "open");
      if (q.response)
        db.prepare("INSERT INTO responses (question_id, department, text) VALUES (?, ?, ?)").run(
          lastInsertRowid,
          to,
          JSON.stringify(q.response),
        );
    }
  }
  const now = currentTime();
  if (user_version < 5) {
    // Meetings used to be saved by weekday only. Each one gets its next real date.
    const move = db.prepare("UPDATE meetings SET slot = ? WHERE slot = ?");
    for (const { slot } of db.prepare("SELECT slot FROM meetings").all() as { slot: string }[])
      move.run(datedSlot(slot, now), slot);
    db.exec(`PRAGMA user_version = ${VERSION}`);
  }
  if (user_version === 0) {
    for (const [slot, m] of Object.entries(sampleMeetings))
      insert(db, { slot: datedSlot(slot, now), urgent: false, ...m });
  }
  db.exec("COMMIT");
  return db;
}

/** Opened once. After an update of this file adds a version, it is opened again. */
export function getDb() {
  if (store.meetingsDb?.version !== VERSION) store.meetingsDb = { version: VERSION, db: open() };
  return store.meetingsDb.db;
}

export const currentTime = () => Date.now();

function insert(db: DatabaseSync, m: MeetingInput) {
  db.prepare("INSERT INTO meetings (id, slot, name, department, meet_with, request, urgent) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    randomUUID(),
    m.slot,
    JSON.stringify(m.name),
    JSON.stringify(m.department),
    JSON.stringify(m.meetWith),
    JSON.stringify(m.request),
    Number(m.urgent),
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
  const rows = getDb().prepare("SELECT id, slot, name, department, meet_with, request, urgent FROM meetings").all() as {
    id: string;
    slot: SlotId;
    name: string;
    department: string;
    meet_with: string;
    request: string;
    urgent: number;
  }[];
  const result: Meetings = {};
  for (const row of rows) {
    result[row.slot] = {
      id: row.id,
      name: JSON.parse(row.name),
      department: JSON.parse(row.department),
      meetWith: JSON.parse(row.meet_with),
      request: JSON.parse(row.request),
      urgent: row.urgent === 1,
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
      .prepare(
        "UPDATE meetings SET slot = ?, name = ?, department = ?, meet_with = ?, request = ?, urgent = ? WHERE id = ?",
      )
      .run(
        m.slot,
        JSON.stringify(m.name),
        JSON.stringify(m.department),
        JSON.stringify(m.meetWith),
        JSON.stringify(m.request),
        Number(m.urgent),
        id,
      );
    return changes ? "ok" : "missing";
  });

export function removeMeeting(id: string): SaveResult {
  const { changes } = getDb().prepare("DELETE FROM meetings WHERE id = ?").run(id);
  return changes ? "ok" : "missing";
}
