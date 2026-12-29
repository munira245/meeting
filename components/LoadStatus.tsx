"use client";

import { useLanguage } from "./LanguageProvider";
import styles from "./LoadStatus.module.css";

/** Shown while data is on its way, or when it could not be loaded. */
export function LoadStatus({ failed }: { failed: boolean }) {
  const { t } = useLanguage();
  return (
    <p role="status" className={failed ? styles.failed : styles.loading}>
      {t(failed ? "loadFailed" : "loading")}
    </p>
  );
}
