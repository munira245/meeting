"use client";

import type { Question, QuestionChange, QuestionInput, QuestionStatus } from "./questions";
import { remoteStore, useRemote, useSaving, type SaveResult } from "./remoteStore";
import { slotId, type Hour, type VenueId } from "./schedule";
import { rowsOf, supabase } from "./supabase";

type Row = {
  id: number;
  from_department_id: number;
  to_department_id: number;
  transferred_from_id: number | null;
  question: string;
  status: QuestionStatus;
  sent_at: string | null;
  responses: { id: number; department_id: number; response: string; sent_at: string | null }[];
  meetings: {
    venue: VenueId;
    meeting_date: string;
    start_hour: Hour;
    cancelled_at: string | null;
    confirmed_at: string | null;
  }[];
};

const store = remoteStore<Question[]>(async () => {
  const rows = await rowsOf<Row>(
    supabase
      .from("questions")
      .select(
        `id, from_department_id, to_department_id, transferred_from_id, question, status, sent_at,
         responses (id, department_id, response, sent_at),
         meetings (venue, meeting_date, start_hour, cancelled_at, confirmed_at)`,
      )
      .order("id", { ascending: false })
      .order("id", { referencedTable: "responses" })
      .order("id", { referencedTable: "meetings", ascending: false }),
  );
  return rows.map((row) => {
    const meeting = row.meetings.find((m) => !m.cancelled_at);
    return {
      id: row.id,
      from: row.from_department_id,
      to: row.to_department_id,
      movedFrom: row.transferred_from_id,
      question: row.question,
      status: row.status,
      sentAt: row.sent_at,
      responses: row.responses.map((r) => ({ id: r.id, department: r.department_id, text: r.response, sentAt: r.sent_at })),
      meeting: meeting
        ? {
            slot: slotId(meeting.venue, meeting.meeting_date, meeting.start_hour),
            confirmed: meeting.confirmed_at !== null,
          }
        : null,
    };
  });
}, 5000);

async function insert(table: "questions" | "responses", row: object): Promise<{ result: SaveResult }> {
  const { error } = await supabase.from(table).insert(row);
  return { result: error ? "failed" : "ok" };
}

/** Changes the question only if the same department still has it. */
async function edit(question: Question, values: object): Promise<{ result: SaveResult }> {
  const { data, error } = await supabase
    .from("questions")
    .update(values)
    .eq("id", question.id)
    .eq("to_department_id", question.to)
    .select("id");
  return { result: error ? "failed" : data.length ? "ok" : "missing" };
}

function apply(question: Question, change: QuestionChange) {
  switch (change.action) {
    case "respond":
      return insert("responses", {
        question_id: question.id,
        department_id: question.to,
        response: change.text.trim(),
      });
    case "status":
      return edit(question, { status: change.status });
    case "transfer":
      // The new department starts with an open question.
      return edit(question, { to_department_id: change.to, transferred_from_id: question.to, status: "open" });
  }
}

export function useQuestions() {
  const { data, failed } = useRemote(store);
  const { busy, save } = useSaving(store);
  return {
    questions: data,
    failed,
    busy,
    ask: ({ from, to, question }: QuestionInput) =>
      save(() =>
        insert("questions", { from_department_id: from, to_department_id: to, question: question.trim() }),
      ),
    change: (question: Question, c: QuestionChange) => save(() => apply(question, c)),
  };
}
