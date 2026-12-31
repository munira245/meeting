"use client";

import { useState } from "react";
import { text, type TextKey } from "@/lib/i18n";
import { bookableDates, parseSlot, slotStart } from "@/lib/schedule";
import { useMeetings } from "@/lib/useMeetings";
import { useNow } from "@/lib/useNow";
import { useOwnMeetings, type MeetingRecord } from "@/lib/useOwnMeetings";
import { useVenues } from "@/lib/useVenues";
import { useAccount } from "./AccountGate";
import { BlockNotice } from "./BlockNotice";
import { ButtonLink } from "./ButtonLink";
import { CardGrid } from "./CardSection";
import { ConfirmButton } from "./ConfirmButton";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { MeetingCard } from "./MeetingCard";
import styles from "./MyMeetingsScreen.module.css";
import { PageHeader } from "./PageHeader";
import { ReminderWatcher } from "./ReminderWatcher";
import { StatusMessage } from "./StatusMessage";
import { TabGroup } from "./TabGroup";

const tabs = [
  { id: "coming", label: text.tabComing, empty: "noNextMeetings" },
  { id: "past", label: text.tabPast, empty: "noPastMeetings" },
  { id: "cancelled", label: text.cancelled, empty: "noCancelledMeetings" },
  { id: "refused", label: text.refused, empty: "noRefusedMeetings" },
] as const;
type Tab = (typeof tabs)[number]["id"];

export function MyMeetingsScreen({ initialNow }: { initialNow: number }) {
  const { lang, t } = useLanguage();
  const own = useAccount().profile.department;
  const now = useNow(initialNow);
  const { meetings: timetable } = useMeetings();
  const { meetings, failed, busy, cancel, restore } = useOwnMeetings(own);
  const { venues, describe } = useVenues();
  const [tab, setTab] = useState<Tab>("coming");
  const [notice, setNotice] = useState<{ message: TextKey; undo?: string } | null>(null);
  const dates = bookableDates(now);

  const tabOf = (m: MeetingRecord): Tab =>
    m.state === "cancelled" || m.state === "refused" ? m.state : slotStart(m.slot) > now ? "coming" : "past";
  const shown = (meetings ?? []).filter((m) => tabOf(m) === tab);
  // The soonest meeting comes first. In the other lists the latest does.
  if (tab === "coming") shown.reverse();

  async function remove(id: string) {
    const { result } = await cancel(id);
    setNotice(
      result === "ok"
        ? { message: "removedDone", undo: id }
        : { message: result === "late" ? "tooLate" : result === "missing" ? "confirmGone" : "saveFailed" },
    );
  }

  async function undo(id: string) {
    const { result } = await restore(id);
    setNotice(
      result === "ok"
        ? null
        : { message: result === "taken" ? "undoTaken" : result === "blocked" ? "departmentBlocked" : result === "late" ? "tooLate" : "saveFailed" },
    );
  }

  const undoId = notice?.undo;
  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={timetable ?? {}} />
      <PageHeader title="myMeetingsTitle" intro="myMeetingsIntro" />
      <BlockNotice now={now} />
      <div className={styles.tabs}>
        <TabGroup
          label={t("myMeetingsTitle")}
          options={tabs}
          active={tab}
          onChange={(next) => {
            setTab(next);
            setNotice(null);
          }}
        />
      </div>
      <StatusMessage message={notice?.message ?? null} busy={busy} onUndo={undoId ? () => void undo(undoId) : undefined} />
      {(!meetings || failed) && <LoadStatus failed={failed} />}
      {meetings && !shown.length && <p>{t(tabs.find((x) => x.id === tab)?.empty ?? "noNextMeetings")}</p>}
      <CardGrid>
        {shown.map((m) => {
          const { venue, date } = parseSlot(m.slot);
          const inTimetable = dates.includes(date) && venues?.some((v) => v.id === venue && !v.hidden);
          return (
            <MeetingCard key={m.id} slot={m.slot} meeting={m} state={m.state}>
              {tab === "coming" && inTimetable && (
                <ButtonLink href={`/schedule?venue=${venue}&date=${date}`} variant="plain">
                  {t("seeOnSchedule")}
                </ButtonLink>
              )}
              {tab === "coming" && m.department === own && (
                <ConfirmButton
                  label="remove"
                  sure="removeSure"
                  keep="keepMeeting"
                  about={describe(m.slot, lang)}
                  busy={busy}
                  onConfirm={() => void remove(m.id)}
                />
              )}
            </MeetingCard>
          );
        })}
      </CardGrid>
    </main>
  );
}
