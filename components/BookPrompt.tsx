"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import styles from "./BookPrompt.module.css";

/** Takes people who have no question straight to the schedule. */
export function BookPrompt() {
  const { t } = useLanguage();
  return (
    <div className={styles.prompt}>
      <p>{t("bookPrompt")}</p>
      <Link href="/schedule" className={styles.link}>
        {t("newMeeting")}
      </Link>
    </div>
  );
}
