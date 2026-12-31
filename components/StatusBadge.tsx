"use client";

import type { TextKey } from "@/lib/i18n";
import type { QuestionStatus } from "@/lib/questions";
import { useLanguage } from "./LanguageProvider";
import styles from "./StatusBadge.module.css";

/** Questions have a status, and meetings have a state. */
type Status = QuestionStatus | "waiting" | "confirmed" | "cancelled" | "refused";

const labels: Record<Status, TextKey> = {
  open: "statusOpen",
  meeting: "meetingRequired",
  done: "done",
  waiting: "waiting",
  confirmed: "confirmed",
  cancelled: "cancelled",
  refused: "refused",
};

export function StatusBadge({ status }: { status: Status }) {
  const { t } = useLanguage();
  return <span className={`${styles.badge} ${styles[status]}`}>{t(labels[status])}</span>;
}
