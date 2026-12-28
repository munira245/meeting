// Server only: questions between departments, in the same shared database as the meetings.
import { getSql } from "./db";
import type { Question, QuestionChange, QuestionInput, QuestionStatus } from "./questions";
import type { Statement } from "./sql";

export async function listQuestions(): Promise<Question[]> {
  const sql = await getSql();
  const [questions, responses] = await sql.batch([
    {
      sql: "SELECT id, from_department, to_department, moved_from, question, status FROM questions ORDER BY id DESC",
    },
    { sql: "SELECT id, question_id, department, text FROM responses ORDER BY id" },
  ]);
  const byQuestion = Map.groupBy(
    responses.rows as { id: number; question_id: number; department: string; text: string }[],
    (r) => r.question_id,
  );
  const rows = questions.rows as {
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

async function write(statement: Statement) {
  const [{ changes }] = await (await getSql()).batch([statement]);
  return changes ? "ok" : "missing";
}

export const addQuestion = (q: QuestionInput) =>
  write({
    sql: "INSERT INTO questions (from_department, to_department, question) VALUES (?, ?, ?)",
    args: [JSON.stringify(q.from), JSON.stringify(q.to), JSON.stringify(q.question)],
  });

export function changeQuestion(id: number, change: QuestionChange) {
  switch (change.action) {
    case "respond":
      // The response comes from the department that has the question now.
      return write({
        sql: "INSERT INTO responses (question_id, department, text) SELECT id, to_department, ? FROM questions WHERE id = ?",
        args: [JSON.stringify(change.text), id],
      });
    case "status":
      return write({ sql: "UPDATE questions SET status = ? WHERE id = ?", args: [change.status, id] });
    case "transfer":
      // The new department starts with an open question.
      return write({
        sql: "UPDATE questions SET moved_from = to_department, to_department = ?, status = 'open' WHERE id = ?",
        args: [JSON.stringify(change.to), id],
      });
  }
}
