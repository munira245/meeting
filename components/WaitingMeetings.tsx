"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { formatNumber } from "@/lib/numbers";
import { slotStart, type SlotId } from "@/lib/schedule";
import { useMeetings } from "@/lib/useMeetings";
import { useNow } from "@/lib/useNow";
import { Card, CardGrid, CardSection } from "./CardSection";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { StatusMessage } from "./StatusMessage";
import { WaitingMeeting } from "./WaitingMeeting";

/** The coming meetings that the manager has not confirmed yet, soonest first. */
export function WaitingMeetings({ initialNow }: { initialNow: number }) {
  const { lang, t } = useLanguage();
  const now = useNow(initialNow);
  const { meetings, failed, busy, confirm } = useMeetings();
  const [message, setMessage] = useState<TextKey | null>(null);

  const waiting = (Object.keys(meetings ?? {}) as SlotId[])
    .flatMap((slot) => {
      const meeting = meetings?.[slot];
      return meeting && !meeting.confirmed && slotStart(slot) > now ? [{ slot, meeting }] : [];
    })
    .sort((a, b) => slotStart(a.slot) - slotStart(b.slot));

  async function save(id: string) {
    const { result } = await confirm(id);
    setMessage(result === "ok" ? "confirmDone" : result === "missing" ? "confirmGone" : "saveFailed");
  }

  return (
    <CardSection title={t("waitingMeetings")} count={meetings ? formatNumber(waiting.length, lang) : undefined}>
      <StatusMessage message={message} busy={busy} />
      {(!meetings || failed) && <LoadStatus failed={failed} />}
      {meetings && !waiting.length && <p>{t("nothingWaiting")}</p>}
      <CardGrid>
        {waiting.map(({ slot, meeting }) => (
          <Card key={meeting.id}>
            <WaitingMeeting slot={slot} meeting={meeting} busy={busy} onConfirm={() => void save(meeting.id)} />
          </Card>
        ))}
      </CardGrid>
    </CardSection>
  );
}
