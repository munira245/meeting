"use client";

import { formatMoment } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { useAccount } from "./AccountGate";
import styles from "./BlockNotice.module.css";
import { useLanguage } from "./LanguageProvider";

/** Tells people that their department can't book for now. */
export function BlockNotice({ now }: { now: number }) {
  const { lang, t } = useLanguage();
  const own = useAccount().profile.department;
  const until = useDepartments().departments?.find((d) => d.id === own)?.blockedUntil;
  if (!until || Date.parse(until) <= now) return null;
  return (
    <p role="status" className={styles.notice}>
      {t("blockedNotice")} <strong>{formatMoment(until, lang)}</strong>
    </p>
  );
}
