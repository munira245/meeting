"use client";

import { remoteStore, useRemote, useSaving } from "./remoteStore";
import { slotId, type Hour, type SlotId } from "./schedule";
import { rowsOf, supabase } from "./supabase";
import { cancelMeeting, restoreMeeting } from "./useMeetings";

export type MeetingState = "waiting" | "confirmed" | "cancelled" | "refused";
export type MeetingRecord = {
  id: string;
  slot: SlotId;
  name: string;
  department: number;
  meetWith: number;
  request: string;
  urgent: boolean;
  state: MeetingState;
  confirmedAt: string | null;
  refusedAt: string | null;
  refusalReason: string | null;
};

type Row = {
  id: number;
  venue: string;
  meeting_date: string;
  start_hour: Hour;
  name: string;
  department_id: number;
  meet_with_id: number;
  request: string;
  is_urgent: boolean;
  confirmed_at: string | null;
  cancelled_at: string | null;
  refused_at: string | null;
  refusal_reason: string | null;
};

const LIMIT = 300;

const makeStore = (own: number) =>
  remoteStore<MeetingRecord[]>(async () => {
    const rows = await rowsOf<Row>(
      supabase
        .from("meetings")
        .select(
          `id, venue, meeting_date, start_hour, name, department_id, meet_with_id, request, is_urgent,
           confirmed_at, cancelled_at, refused_at, refusal_reason`,
        )
        .or(`department_id.eq.${own},meet_with_id.eq.${own}`)
        .order("meeting_date", { ascending: false })
        .order("start_hour", { ascending: false })
        .limit(LIMIT),
    );
    return rows.map((row) => ({
      id: String(row.id),
      slot: slotId(row.venue, row.meeting_date, row.start_hour),
      name: row.name,
      department: row.department_id,
      meetWith: row.meet_with_id,
      request: row.request,
      urgent: row.is_urgent,
      state: row.refused_at ? "refused" : row.cancelled_at ? "cancelled" : row.confirmed_at ? "confirmed" : "waiting",
      confirmedAt: row.confirmed_at,
      refusedAt: row.refused_at,
      refusalReason: row.refusal_reason,
    }));
  }, 5000);

const stores = new Map<number, ReturnType<typeof makeStore>>();

function storeOf(own: number) {
  let store = stores.get(own);
  if (!store) stores.set(own, (store = makeStore(own)));
  return store;
}

/** Every meeting that a department booked or is invited to, latest first. */
export function useOwnMeetings(own: number) {
  const store = storeOf(own);
  const { data, failed } = useRemote(store);
  const { busy, save } = useSaving(store);
  return {
    meetings: data,
    failed,
    busy,
    cancel: (id: string) => save(() => cancelMeeting(id)),
    restore: (id: string) => save(() => restoreMeeting(id)),
  };
}
