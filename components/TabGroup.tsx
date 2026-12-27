"use client";

import type { Localized } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import styles from "./TabGroup.module.css";

type Props<Id extends string> = {
  label: string;
  options: readonly { id: Id; label: Localized }[];
  active: Id;
  onChange: (id: Id) => void;
  showLabel?: boolean;
};

export function TabGroup<Id extends string>({ label, options, active, onChange, showLabel }: Props<Id>) {
  const { lang } = useLanguage();
  return (
    <div className={styles.tabs} role="group" aria-label={label}>
      {showLabel && <span className={styles.label}>{label}</span>}
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={styles.tab}
          aria-pressed={active === o.id}
          onClick={() => onChange(o.id)}
        >
          {o.label[lang]}
        </button>
      ))}
    </div>
  );
}
