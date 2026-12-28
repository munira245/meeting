"use client";

import type { TextKey } from "@/lib/i18n";
import type { QuestionStatus } from "@/lib/questions";
import { useLanguage } from "./LanguageProvider";
import styles from "./StatusBadge.module.css";

const labels: Record<QuestionStatus, TextKey> = {
  open: "statusOpen",
  meeting: "meetingRequired",
  done: "done",
};

export function StatusBadge({ status }: { status: QuestionStatus }) {
  const { t } = useLanguage();
  return <span className={`${styles.badge} ${styles[status]}`}>{t(labels[status])}</span>;
}
