"use client";

import type { MeetingInput, Meetings } from "./schedule";
import { useShared } from "./useShared";

export function useMeetings(initial: Meetings) {
  const { data, busy, change } = useShared("/api/meetings", "meetings", initial);
  return {
    meetings: data,
    busy,
    add: (m: MeetingInput) => change("", "POST", m),
    update: (id: string, m: MeetingInput) => change(`/${id}`, "PUT", m),
    remove: (id: string) => change(`/${id}`, "DELETE"),
  };
}
