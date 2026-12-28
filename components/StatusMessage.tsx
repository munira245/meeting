"use client";

import type { TextKey } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import styles from "./StatusMessage.module.css";

type Props = { message: TextKey | null; onUndo?: () => void };

export function StatusMessage({ message, onUndo }: Props) {
  const { t } = useLanguage();
  return (
    <div role="status">
      {message && (
        <p className={styles.message}>
          {t(message)}
          {onUndo && (
            <button type="button" className={styles.undo} onClick={onUndo}>
              {t("undo")}
            </button>
          )}
        </p>
      )}
    </div>
  );
}
