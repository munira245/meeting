// Server only: questions between departments, in the same shared file as the meetings.
import { getDb } from "./db";
import type { Question, QuestionChange, QuestionInput, QuestionStatus } from "./questions";

export function listQuestions(): Question[] {
  const db = getDb();
  const responses = db.prepare("SELECT id, question_id, department, text FROM responses ORDER BY id").all() as {
    id: number;
    question_id: number;
    department: string;
    text: string;
  }[];
  const byQuestion = Map.groupBy(responses, (r) => r.question_id);
  const rows = db
    .prepare("SELECT id, from_department, to_department, moved_from, question, status FROM questions ORDER BY id DESC")
    .all() as {
    id: number;
    from_department: string;
    to_department: string;
    moved_from: string | null;
    question: string;
    status: QuestionStatus;
  }[];
  return rows.map((row) => ({
    id: row.id,
    from: JSON.parse(row.from_department),
    to: JSON.parse(row.to_department),
    movedFrom: row.moved_from && JSON.parse(row.moved_from),
    question: JSON.parse(row.question),
    status: row.status,
    responses: (byQuestion.get(row.id) ?? []).map((r) => ({
      id: r.id,
      department: JSON.parse(r.department),
      text: JSON.parse(r.text),
    })),
  }));
}

export function addQuestion(q: QuestionInput) {
  getDb()
    .prepare("INSERT INTO questions (from_department, to_department, question) VALUES (?, ?, ?)")
    .run(JSON.stringify(q.from), JSON.stringify(q.to), JSON.stringify(q.question));
  return "ok" as const;
}

function runChange(id: number, change: QuestionChange) {
  const db = getDb();
  switch (change.action) {
    case "respond":
      // The response comes from the department that has the question now.
      return db
        .prepare(
          "INSERT INTO responses (question_id, department, text) SELECT id, to_department, ? FROM questions WHERE id = ?",
        )
        .run(JSON.stringify(change.text), id);
    case "status":
      return db.prepare("UPDATE questions SET status = ? WHERE id = ?").run(change.status, id);
    case "transfer":
      // The new department starts with an open question.
      return db
        .prepare(
          "UPDATE questions SET moved_from = to_department, to_department = ?, status = 'open' WHERE id = ?",
        )
        .run(JSON.stringify(change.to), id);
  }
}

export const changeQuestion = (id: number, change: QuestionChange) =>
  runChange(id, change).changes ? "ok" : "missing";
