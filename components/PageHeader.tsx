"use client";

import { useLanguage } from "./LanguageProvider";
import { LanguageSwitch } from "./LanguageSwitch";
import styles from "./PageHeader.module.css";

export function PageHeader() {
  const { t } = useLanguage();
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{t("title")}</h1>
        <p className={styles.intro}>{t("intro")}</p>
      </div>
      <LanguageSwitch />
    </header>
  );
}
