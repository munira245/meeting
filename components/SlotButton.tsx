"use client";

import { localize, type Meeting } from "@/lib/schedule";
import { BellIcon } from "./BellIcon";
import { useLanguage } from "./LanguageProvider";
import styles from "./SlotButton.module.css";

type Props = { when: string; meeting?: Meeting; selected: boolean; reminder: boolean; onSelect: () => void };

export function SlotButton({ when, meeting, selected, reminder, onSelect }: Props) {
  const { lang, t } = useLanguage();
  const name = meeting && localize(meeting.name, lang);
  const department = meeting && localize(meeting.department, lang);
  const request = meeting && localize(meeting.request, lang);
  return (
    <button
      type="button"
      className={`${styles.slot} ${meeting ? styles.booked : styles.free}`}
      aria-pressed={selected}
      aria-label={[when, ...(meeting ? [t("booked"), name, department, request, ...(reminder ? [t("reminderOn")] : [])] : [t("free")])].join(", ")}
      onClick={onSelect}
    >
      {meeting ? (
        <>
          <span className={styles.top}>
            <bdi className={styles.name}>{name}</bdi>
            {reminder && <BellIcon filled />}
          </span>
          <bdi className={styles.department}>{department}</bdi>
          <bdi className={styles.request}>{request}</bdi>
        </>
      ) : (
        <span>{t("free")}</span>
      )}
    </button>
  );
}
