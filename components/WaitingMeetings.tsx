"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { formatNumber } from "@/lib/numbers";
import { slotStart, type SlotId } from "@/lib/schedule";
import { useMeetings } from "@/lib/useMeetings";
import { useNow } from "@/lib/useNow";
import { useVenues } from "@/lib/useVenues";
import { Button } from "./Button";
import { CardGrid, CardSection } from "./CardSection";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { MeetingCard } from "./MeetingCard";
import { RefuseForm } from "./RefuseForm";
import { StatusMessage } from "./StatusMessage";

/** The coming meetings that the manager has not decided about yet, soonest first. */
export function WaitingMeetings({ initialNow }: { initialNow: number }) {
  const { lang, t } = useLanguage();
  const now = useNow(initialNow);
  const { meetings, failed, busy, confirm, refuse } = useMeetings();
  const { describe } = useVenues();
  const [message, setMessage] = useState<TextKey | null>(null);
  const [refusing, setRefusing] = useState<string | null>(null);

  const waiting = (Object.keys(meetings ?? {}) as SlotId[])
    .flatMap((slot) => {
      const meeting = meetings?.[slot];
      return meeting && !meeting.confirmed && slotStart(slot) > now ? [{ slot, meeting }] : [];
    })
    .sort((a, b) => slotStart(a.slot) - slotStart(b.slot));

  async function save(action: ReturnType<typeof confirm>, done: TextKey) {
    const { result } = await action;
    setMessage(result === "ok" ? done : result === "missing" ? "confirmGone" : "saveFailed");
    if (result !== "failed") setRefusing(null);
  }

  return (
    <CardSection title={t("waitingMeetings")} count={meetings ? formatNumber(waiting.length, lang) : undefined}>
      <StatusMessage message={message} busy={busy} />
      {(!meetings || failed) && <LoadStatus failed={failed} />}
      {meetings && !waiting.length && <p>{t("nothingWaiting")}</p>}
      <CardGrid>
        {waiting.map(({ slot, meeting }) => (
          <MeetingCard key={meeting.id} slot={slot} meeting={meeting} state="waiting">
            {refusing === meeting.id ? (
              <RefuseForm
                busy={busy}
                onRefuse={(reason) => void save(refuse(meeting.id, reason), "refuseDone")}
                onClose={() => setRefusing(null)}
              />
            ) : (
              <>
                <Button
                  disabled={busy}
                  aria-label={`${t("confirm")}: ${describe(slot, lang)}`}
                  onClick={() => void save(confirm(meeting.id), "confirmDone")}
                >
                  {t("confirm")}
                </Button>
                <Button
                  variant="danger"
                  disabled={busy}
                  aria-label={`${t("refuse")}: ${describe(slot, lang)}`}
                  onClick={() => setRefusing(meeting.id)}
                >
                  {t("refuse")}
                </Button>
              </>
            )}
          </MeetingCard>
        ))}
      </CardGrid>
    </CardSection>
  );
}
