"use client";

import type { SlotId } from "./schedule";
import { useOwnMeetings } from "./useOwnMeetings";
import { useQuestions } from "./useQuestions";

export type Notice = {
  id: string;
  /** When it happened. */
  at: string;
  href: "/questions?mine=1" | "/meetings";
  detail: string;
} & (
  | { kind: "question" | "response"; department: number }
  | { kind: "confirmed" | "refused"; slot: SlotId }
);

const SHOWN = 20;

/** What happened for a department, newest first. */
export function useNotifications(own: number): Notice[] {
  const { questions } = useQuestions();
  const { meetings } = useOwnMeetings(own);
  const notices: Notice[] = [];

  for (const q of questions ?? []) {
    const href = "/questions?mine=1";
    if (q.to === own && q.sentAt)
      notices.push({ kind: "question", id: `q${q.id}`, at: q.sentAt, href, detail: q.question, department: q.from });
    if (q.from !== own) continue;
    for (const r of q.responses)
      if (r.sentAt && r.department !== own)
        notices.push({ kind: "response", id: `r${r.id}`, at: r.sentAt, href, detail: r.text, department: r.department });
  }
  for (const m of meetings ?? []) {
    const shared = { href: "/meetings", slot: m.slot } as const;
    if (m.state === "confirmed" && m.confirmedAt)
      notices.push({ kind: "confirmed", id: `c${m.id}`, at: m.confirmedAt, detail: m.request, ...shared });
    if (m.state === "refused" && m.refusedAt && m.department === own)
      notices.push({ kind: "refused", id: `x${m.id}`, at: m.refusedAt, detail: m.refusalReason ?? "", ...shared });
  }
  return notices.sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, SHOWN);
}
