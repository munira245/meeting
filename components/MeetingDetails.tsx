"use client";

import { useEffect, useRef } from "react";
import type { Meeting, SlotId } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { useVenues } from "@/lib/useVenues";
import { Button } from "./Button";
import { FixedField } from "./FixedField";
import { useLanguage } from "./LanguageProvider";
import styles from "./MeetingDetails.module.css";
import { RemindButton } from "./RemindButton";
import { StatusBadge } from "./StatusBadge";

type Props = { meeting: Meeting; slot: SlotId; remind: boolean; onRemind: () => void; onClose: () => void };

/** A meeting of another department: people can read it, but not change it. */
export function MeetingDetails({ meeting, slot, remind, onRemind, onClose }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const { describe } = useVenues();
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => titleRef.current?.focus(), [meeting.id]);

  return (
    <section className={styles.card} aria-labelledby="details-title">
      <h2 id="details-title" ref={titleRef} tabIndex={-1} className={styles.title}>
        {t("meetingDetails")}
      </h2>
      <p>
        <strong>{describe(slot, lang)}</strong>{" "}
        <StatusBadge status={meeting.confirmed ? "confirmed" : "waiting"} />
      </p>
      <FixedField label={t("name")} value={meeting.name} />
      <FixedField label={t("bookedBy")} value={nameOf(meeting.department, lang)} />
      <FixedField label={t("meetWith")} value={nameOf(meeting.meetWith, lang)} />
      <FixedField label={t("request")} value={meeting.request} />
      <p className={styles.note}>{t("notYourMeeting")}</p>
      <div className={styles.actions}>
        <RemindButton on={remind} onToggle={onRemind} />
        <Button variant="plain" onClick={onClose}>
          {t("newMeeting")}
        </Button>
      </div>
    </section>
  );
}
