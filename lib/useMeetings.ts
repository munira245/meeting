"use client";

import { useSyncExternalStore } from "react";
import { browserStore } from "./browserStore";
import { datedSlot, sampleMeetings, type Meeting, type MeetingInput, type Meetings, type SlotId } from "./schedule";

export type SaveResult = "ok" | "taken" | "missing";

function samples() {
  const now = Date.now();
  const meetings: Meetings = {};
  for (const [slot, m] of Object.entries(sampleMeetings))
    meetings[datedSlot(slot, now)] = { ...m, id: `sample-${slot}`, urgent: false };
  return meetings;
}

const store = browserStore<Meetings>("meetings", samples, {});

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
const find = (meetings: Meetings, id: string) =>
  (Object.keys(meetings) as SlotId[]).find((slot) => meetings[slot]?.id === id);

/** Books the slot. One venue, date and time never holds two meetings. */
function add({ slot, ...meeting }: MeetingInput): { result: SaveResult; meeting?: Meeting } {
  if (store.latest()[slot]) return { result: "taken" };
  const saved = { ...meeting, id: newId() };
  store.update((meetings) => ({ ...meetings, [slot]: saved }));
  return { result: "ok", meeting: saved };
}

function update(id: string, { slot, ...meeting }: MeetingInput): { result: SaveResult; meeting?: Meeting } {
  const meetings = store.latest();
  const old = find(meetings, id);
  if (!old) return { result: "missing" };
  if (slot !== old && meetings[slot]) return { result: "taken" };
  const saved = { ...meeting, id };
  store.update((all) => {
    const next = { ...all };
    delete next[old];
    next[slot] = saved;
    return next;
  });
  return { result: "ok", meeting: saved };
}

function remove(id: string): { result: SaveResult } {
  const slot = find(store.latest(), id);
  if (!slot) return { result: "missing" };
  store.update((meetings) => {
    const next = { ...meetings };
    delete next[slot];
    return next;
  });
  return { result: "ok" };
}

export function useMeetings() {
  const meetings = useSyncExternalStore(store.subscribe, store.read, store.readOnServer);
  return { meetings, add, update, remove };
}
