"use client";

import type { ReactNode } from "react";
import type { SlotId } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import type { MeetingState } from "@/lib/useOwnMeetings";
import { useVenues } from "@/lib/useVenues";
import { Card } from "./CardSection";
import { useLanguage } from "./LanguageProvider";
import styles from "./MeetingCard.module.css";
import { StatusBadge } from "./StatusBadge";

type Props = {
  slot: SlotId;
  meeting: { name: string; department: number; meetWith: number; request: string; urgent: boolean; refusalReason?: string | null };
  state: MeetingState;
  /** Buttons for this meeting. */
  children?: ReactNode;
};

export function MeetingCard({ slot, meeting, state, children }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const { describe } = useVenues();
  return (
    <Card>
      <div className={styles.badges}>
        <StatusBadge status={state} />
        {meeting.urgent && <span className={styles.urgent}>{t("urgent")}</span>}
      </div>
      <h3 className={styles.when}>{describe(slot, lang)}</h3>
      <p>
        <bdi>{meeting.name}</bdi>
      </p>
      <p>
        {t("from")} <bdi>{nameOf(meeting.department, lang)}</bdi>
      </p>
      <p>
        {t("with")} <bdi>{nameOf(meeting.meetWith, lang)}</bdi>
      </p>
      <p>
        <bdi>{meeting.request}</bdi>
      </p>
      {meeting.refusalReason && (
        <p>
          <strong>{t("refusalReason")}</strong> <bdi>{meeting.refusalReason}</bdi>
        </p>
      )}
      <div className={styles.actions}>{children}</div>
    </Card>
  );
}
