"use client";

import type { Meeting } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { BellIcon } from "./BellIcon";
import { useLanguage } from "./LanguageProvider";
import styles from "./SlotButton.module.css";
import { StatusBadge } from "./StatusBadge";

type Props = { when: string; meeting?: Meeting; selected: boolean; passed: boolean; reminder: boolean; onSelect: () => void };

export function SlotButton({ when, meeting, selected, passed, reminder, onSelect }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const name = meeting?.name;
  const department = meeting && nameOf(meeting.department, lang);
  const meetWith = meeting && nameOf(meeting.meetWith, lang);
  const request = meeting?.request;
  return (
    <button
      type="button"
      className={`${styles.slot} ${meeting ? styles.booked : styles.free}`}
      aria-pressed={selected}
      aria-label={[when, ...(meeting ? [t("booked"), t(meeting.confirmed ? "confirmed" : "waiting"), ...(meeting.urgent ? [t("urgent")] : []), name, department, ...(meetWith ? [`${t("with")} ${meetWith}`] : []), request, ...(reminder ? [t("reminderOn")] : [])] : [t(passed ? "passed" : "free")])].join(", ")}
      disabled={passed && !meeting}
      onClick={onSelect}
    >
      {meeting ? (
        <>
          {meeting.urgent && <span className={styles.urgent}>{t("urgent")}</span>}
          {!meeting.confirmed && (
            <span className={styles.waiting}>
              <StatusBadge status="waiting" />
            </span>
          )}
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
