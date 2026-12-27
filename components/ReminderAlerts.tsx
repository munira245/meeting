"use client";

import { formatHour, localize, parseSlot, venues } from "@/lib/schedule";
import type { DueMeeting } from "@/lib/useReminders";
import { BellIcon } from "./BellIcon";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import styles from "./ReminderAlerts.module.css";

type Props = { due: DueMeeting[]; onDismiss: (id: string) => void };

export function ReminderAlerts({ due, onDismiss }: Props) {
  const { lang, t } = useLanguage();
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
                {formatHour(hour, lang)} · {venues.find((v) => v.id === venue)?.label[lang]}
              </span>
              <bdi>{localize(meeting.request, lang)}</bdi>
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
