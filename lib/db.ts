// Server only: every booking lives in one shared database.
import { randomUUID } from "node:crypto";
import { sampleQuestions } from "./questions";
import { datedSlot, sampleMeetings, type Meeting, type MeetingInput, type Meetings, type SlotId } from "./schedule";
import { openSql, type Sql, type Statement } from "./sql";

export type SaveResult = "ok" | "taken" | "missing";

const store = globalThis as typeof globalThis & { meetingsSql?: Promise<Sql> };

export const currentTime = () => Date.now();

const tables: Statement[] = [
  {
    // UNIQUE on slot (venue + date + hour) is what makes double booking impossible.
    sql: `CREATE TABLE meetings (
      id TEXT PRIMARY KEY,
      slot TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      meet_with TEXT NOT NULL,
      request TEXT NOT NULL,
      urgent INTEGER NOT NULL DEFAULT 0
    ) STRICT`,
  },
  {
    sql: `CREATE TABLE questions (
      id INTEGER PRIMARY KEY,
      from_department TEXT NOT NULL,
      to_department TEXT NOT NULL,
      moved_from TEXT,
      question TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'meeting', 'done'))
    ) STRICT`,
  },
  {
    sql: `CREATE TABLE responses (
      id INTEGER PRIMARY KEY,
      question_id INTEGER NOT NULL REFERENCES questions (id),
      department TEXT NOT NULL,
      text TEXT NOT NULL
    ) STRICT`,
  },
];

const insertMeeting = (m: MeetingInput): Statement => ({
  sql: "INSERT INTO meetings (id, slot, name, department, meet_with, request, urgent) VALUES (?, ?, ?, ?, ?, ?, ?)",
  args: [
    randomUUID(),
    m.slot,
    JSON.stringify(m.name),
    JSON.stringify(m.department),
    JSON.stringify(m.meetWith),
    JSON.stringify(m.request),
    Number(m.urgent),
  ],
});

function samples(): Statement[] {
  const now = currentTime();
  return [
    ...Object.entries(sampleMeetings).map(([slot, m]) =>
      insertMeeting({ slot: datedSlot(slot, now), urgent: false, ...m }),
    ),
    ...sampleQuestions.flatMap((q, i) => {
      const id = i + 1;
      const to = JSON.stringify(q.to);
      const question: Statement = {
        sql: "INSERT INTO questions (id, from_department, to_department, question, status) VALUES (?, ?, ?, ?, ?)",
        args: [id, JSON.stringify(q.from), to, JSON.stringify(q.question), q.status ?? "open"],
      };
      if (!q.response) return [question];
      const response: Statement = {
        sql: "INSERT INTO responses (question_id, department, text) VALUES (?, ?, ?)",
        args: [id, to, JSON.stringify(q.response)],
      };
      return [question, response];
    }),
  ];
}

async function open() {
  const sql = await openSql();
  const isReady = async () => {
    const [found] = await sql.batch([{ sql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'meetings'" }]);
    return found.rows.length > 0;
  };
  if (!(await isReady())) {
    try {
      await sql.batch([...tables, ...samples()]);
    } catch (error) {
      // Another visitor may have set it up at the same moment. Then there is nothing left to do.
      if (!(await isReady())) throw error;
    }
  }
  return sql;
}

/** Opened once. If opening fails, the next visit tries again. */
export function getSql() {
  store.meetingsSql ??= open().catch((error) => {
    store.meetingsSql = undefined;
    throw error;
  });
  return store.meetingsSql;
}

async function write(statement: Statement): Promise<SaveResult> {
  const sql = await getSql();
  try {
    const [{ changes }] = await sql.batch([statement]);
    return changes ? "ok" : "missing";
  } catch (error) {
    if (String(error).includes("UNIQUE constraint failed: meetings.slot")) return "taken";
    throw error;
  }
}

export async function listMeetings(): Promise<Meetings> {
  const sql = await getSql();
  const [{ rows }] = await sql.batch([
    { sql: "SELECT id, slot, name, department, meet_with, request, urgent FROM meetings" },
  ]);
  const result: Meetings = {};
  for (const row of rows as {
    id: string;
    slot: SlotId;
    name: string;
    department: string;
    meet_with: string;
    request: string;
    urgent: number;
  }[]) {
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

export const addMeeting = (m: MeetingInput) => write(insertMeeting(m));

export const updateMeeting = (id: string, m: MeetingInput) =>
  write({
    sql: "UPDATE meetings SET slot = ?, name = ?, department = ?, meet_with = ?, request = ?, urgent = ? WHERE id = ?",
    args: [
      m.slot,
      JSON.stringify(m.name),
      JSON.stringify(m.department),
      JSON.stringify(m.meetWith),
      JSON.stringify(m.request),
      Number(m.urgent),
      id,
    ],
  });

export const removeMeeting = (id: string) => write({ sql: "DELETE FROM meetings WHERE id = ?", args: [id] });
