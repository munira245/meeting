"use client";

import type { TextKey } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { LanguageSwitch } from "./LanguageSwitch";
import { PageNav } from "./PageNav";
import styles from "./PageHeader.module.css";

export function PageHeader({ title, intro }: { title: TextKey; intro: TextKey }) {
  const { t } = useLanguage();
  return (
    <header>
      <div className={styles.bar}>
        <PageNav />
        <LanguageSwitch />
      </div>
      <h1 className={styles.title}>{t(title)}</h1>
      <p className={styles.intro}>{t(intro)}</p>
    </header>
  );
}
