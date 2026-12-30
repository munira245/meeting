"use client";

import { today, weekStart } from "./dates";
import { remoteStore, useRemote, useSaving, type SaveResult } from "./remoteStore";
import { parseSlot, slotId, type Hour, type MeetingInput, type Meetings, type VenueId } from "./schedule";
import { rowsOf, supabase } from "./supabase";

type Row = {
  id: number;
  venue: VenueId;
  meeting_date: string;
  start_hour: Hour;
  name: string;
  department_id: number;
  meet_with_id: number;
  request: string;
  is_urgent: boolean;
  question_id: number | null;
  confirmed_at: string | null;
};

const store = remoteStore<Meetings>(async () => {
  const rows = await rowsOf<Row>(
    supabase
      .from("meetings")
      .select(
        `id, venue, meeting_date, start_hour, name, department_id, meet_with_id, request, is_urgent, question_id,
         confirmed_at`,
      )
      .is("cancelled_at", null)
      // The timetable starts at this week, so older meetings are not needed.
      .gte("meeting_date", weekStart(today(Date.now()))),
  );
  const meetings: Meetings = {};
  for (const row of rows)
    meetings[slotId(row.venue, row.meeting_date, row.start_hour)] = {
      id: String(row.id),
      name: row.name,
      department: row.department_id,
      meetWith: row.meet_with_id,
      request: row.request,
      urgent: row.is_urgent,
      questionId: row.question_id,
      confirmed: row.confirmed_at !== null,
    };
  return meetings;
}, 5000);

type Answer = { result: SaveResult; id?: string };

async function answerOf(query: PromiseLike<{ data: { id: number }[] | null; error: { code: string } | null }>) {
  const { data, error } = await query;
  // 23505: the database already has a meeting at this venue, date and time.
  if (error) return { result: error.code === "23505" ? "taken" : "failed" } satisfies Answer as Answer;
  return (data?.length ? { result: "ok", id: String(data[0].id) } : { result: "missing" }) as Answer;
}

function toRow(m: MeetingInput) {
  const { venue, date, hour } = parseSlot(m.slot);
  return {
    venue,
    meeting_date: date,
    start_hour: hour,
    name: m.name.trim(),
    department_id: m.department,
    meet_with_id: m.meetWith,
    request: m.request.trim(),
    is_urgent: m.urgent,
  };
}

const table = () => supabase.from("meetings");

export function useMeetings() {
  const { data, failed } = useRemote(store);
  const { busy, save } = useSaving(store);
  return {
    meetings: data,
    failed,
    busy,
    add: (m: MeetingInput) =>
      save<Answer>(() => answerOf(table().insert({ ...toRow(m), question_id: m.questionId }).select("id"))),
    update: (id: string, m: MeetingInput) =>
      save<Answer>(() => answerOf(table().update(toRow(m)).eq("id", id).is("cancelled_at", null).select("id"))),
    /** The meeting stays saved as cancelled, and its time becomes free. */
    cancel: (id: string) =>
      save<Answer>(() =>
        answerOf(
          table().update({ cancelled_at: new Date().toISOString() }).eq("id", id).is("cancelled_at", null).select("id"),
        ),
      ),
    /** Only works for the manager. */
    confirm: (id: string) =>
      save<Answer>(async () => {
        const { data, error } = await supabase.rpc("confirm_meeting", { meeting_id: Number(id) });
        return { result: error ? "failed" : data ? "ok" : "missing" };
      }),
    restore: (id: string) =>
      save<Answer>(() => answerOf(table().update({ cancelled_at: null }).eq("id", id).select("id"))),
  };
}
