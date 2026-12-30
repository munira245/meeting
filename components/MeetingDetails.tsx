"use client";

import { useEffect, useRef } from "react";
import { formatDate } from "@/lib/dates";
import { formatHour, parseSlot, venues, type Meeting, type SlotId } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { Button } from "./Button";
import { FixedField } from "./FixedField";
import { useLanguage } from "./LanguageProvider";
import styles from "./MeetingDetails.module.css";
import { RemindButton } from "./RemindButton";

type Props = { meeting: Meeting; slot: SlotId; remind: boolean; onRemind: () => void; onClose: () => void };

/** A meeting of another department: people can read it, but not change it. */
export function MeetingDetails({ meeting, slot, remind, onRemind, onClose }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { venue, date, hour } = parseSlot(slot);
  const place = venues.find((v) => v.id === venue)?.label[lang];

  useEffect(() => titleRef.current?.focus(), [meeting.id]);

  return (
    <section className={styles.card} aria-labelledby="details-title">
      <h2 id="details-title" ref={titleRef} tabIndex={-1} className={styles.title}>
        {t("meetingDetails")}
      </h2>
      <p>
        <strong>{`${place}, ${formatDate(date, lang)}, ${formatHour(hour, lang)}`}</strong>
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
