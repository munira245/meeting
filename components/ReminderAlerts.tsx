"use client";

import { formatHour, parseSlot } from "@/lib/schedule";
import type { DueMeeting } from "@/lib/useReminders";
import { useVenues } from "@/lib/useVenues";
import { BellIcon } from "./BellIcon";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import styles from "./ReminderAlerts.module.css";

type Props = { due: DueMeeting[]; onDismiss: (id: string) => void };

export function ReminderAlerts({ due, onDismiss }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useVenues();
  return (
    <div role="alert" className={styles.list}>
      {due.map(({ slot, meeting }) => {
        const { venue, hour } = parseSlot(slot);
        return (
          <div key={meeting.id} className={styles.alert}>
            <BellIcon filled />
            <p className={styles.text}>
              <strong>{t("reminderTitle")}</strong>
              <span>
                {formatHour(hour, lang)} · {nameOf(venue, lang)}
              </span>
              <bdi>{meeting.request}</bdi>
            </p>
            <Button variant="plain" onClick={() => onDismiss(meeting.id)}>
              {t("dismiss")}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
