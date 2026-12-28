"use client";

import { useLanguage } from "./LanguageProvider";
import styles from "./Terms.module.css";

export function Terms() {
  const { t } = useLanguage();
  return (
    <footer className={styles.terms}>
      <h2 className={styles.title}>{t("terms")}</h2>
      <ul className={styles.list}>
        <li>{t("cancellationTerm")}</li>
        <li>{t("blockTerm")}</li>
      </ul>
    </footer>
  );
}
