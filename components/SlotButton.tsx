"use client";

import { localize, type Meeting } from "@/lib/schedule";
import { BellIcon } from "./BellIcon";
import { useLanguage } from "./LanguageProvider";
import styles from "./SlotButton.module.css";

type Props = { when: string; meeting?: Meeting; selected: boolean; passed: boolean; reminder: boolean; onSelect: () => void };

export function SlotButton({ when, meeting, selected, passed, reminder, onSelect }: Props) {
  const { lang, t } = useLanguage();
  const name = meeting && localize(meeting.name, lang);
  const department = meeting && localize(meeting.department, lang);
  const meetWith = meeting && localize(meeting.meetWith, lang);
  const request = meeting && localize(meeting.request, lang);
  return (
    <button
      type="button"
      className={`${styles.slot} ${meeting ? styles.booked : styles.free}`}
      aria-pressed={selected}
      aria-label={[when, ...(meeting ? [t("booked"), ...(meeting.urgent ? [t("urgent")] : []), name, department, ...(meetWith ? [`${t("with")} ${meetWith}`] : []), request, ...(reminder ? [t("reminderOn")] : [])] : [t(passed ? "passed" : "free")])].join(", ")}
      disabled={passed && !meeting}
      onClick={onSelect}
    >
      {meeting ? (
        <>
          {meeting.urgent && <span className={styles.urgent}>{t("urgent")}</span>}
          <span className={styles.top}>
            <bdi className={styles.name}>{name}</bdi>
            {reminder && <BellIcon filled />}
          </span>
          <bdi className={styles.department}>{department}</bdi>
          {meetWith && (
            <span className={styles.department}>
              {t("with")} <bdi>{meetWith}</bdi>
            </span>
          )}
          <bdi className={styles.request}>{request}</bdi>
        </>
      ) : (
        <span>{t(passed ? "passed" : "free")}</span>
      )}
    </button>
  );
}
