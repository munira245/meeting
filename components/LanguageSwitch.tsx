"use client";

import type { Lang } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import styles from "./LanguageSwitch.module.css";

const options: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "ar", label: "العربية" },
];

export function LanguageSwitch() {
  const { lang, t, setLang } = useLanguage();
  return (
    <div className={styles.group} role="group" aria-label={t("language")}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          aria-pressed={lang === o.id}
          className={styles.option}
          onClick={() => setLang(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
