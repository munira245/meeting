"use client";

import { today, weekStart } from "./dates";
import { remoteStore, resultOf, useRemote, useSaving, type SaveResult } from "./remoteStore";
import { parseSlot, slotId, type Hour, type MeetingInput, type Meetings, type VenueId } from "./schedule";
import { rowsOf, supabase } from "./supabase";
import { refreshDepartments } from "./useDepartments";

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
  if (error) return { result: resultOf(error) } satisfies Answer as Answer;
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

/** The meeting stays saved as cancelled, and its time becomes free. */
export async function cancelMeeting(id: string) {
  const answer = await answerOf(
    table().update({ cancelled_at: new Date().toISOString() }).eq("id", id).is("cancelled_at", null).select("id"),
  );
  // Too many cancellations block the department.
  void refreshDepartments();
  return answer;
}

export async function restoreMeeting(id: string) {
  const answer = await answerOf(table().update({ cancelled_at: null }).eq("id", id).select("id"));
  void refreshDepartments();
  return answer;
}

/** These two only work for the manager. */
async function decide(name: "confirm_meeting" | "refuse_meeting", values: object): Promise<Answer> {
  const { data, error } = await supabase.rpc(name, values);
  return { result: error ? "failed" : data ? "ok" : "missing" };
}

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
    cancel: (id: string) => save<Answer>(() => cancelMeeting(id)),
    restore: (id: string) => save<Answer>(() => restoreMeeting(id)),
    confirm: (id: string) => save<Answer>(() => decide("confirm_meeting", { meeting_id: Number(id) })),
    refuse: (id: string, reason: string) =>
      save<Answer>(() => decide("refuse_meeting", { meeting_id: Number(id), reason: reason.trim() })),
  };
}
