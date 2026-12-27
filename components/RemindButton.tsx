"use client";

import { BellIcon } from "./BellIcon";
import { useLanguage } from "./LanguageProvider";
import styles from "./RemindButton.module.css";

type Props = { on: boolean; describedBy?: string; onToggle: () => void };

export function RemindButton({ on, describedBy, onToggle }: Props) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      className={styles.button}
      aria-pressed={on}
      aria-describedby={describedBy}
      onClick={onToggle}
    >
      <BellIcon filled={on} />
      {t("remindMe")}
    </button>
  );
}
