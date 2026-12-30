"use client";

import { useId, useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { Button } from "./Button";
import styles from "./DeleteAccount.module.css";
import { useLanguage } from "./LanguageProvider";
import { StatusMessage } from "./StatusMessage";

type Props = {
  warning: TextKey;
  keep: TextKey;
  /** Whose account it is, when there are several on the screen. */
  person?: string;
  /** Answers whether it worked. */
  onDelete: () => Promise<boolean>;
};

/** Asks once more before the account is deleted for good. */
export function DeleteAccount({ warning, keep, person, onDelete }: Props) {
  const { t } = useLanguage();
  const titleId = useId();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<TextKey | null>(null);

  async function confirm() {
    setBusy(true);
    const ok = await onDelete();
    setBusy(false);
    if (!ok) setMessage("saveFailed");
  }

  if (!asking)
    return (
      <Button variant="danger" aria-label={person && `${t("deleteAccount")}: ${person}`} onClick={() => setAsking(true)}>
        {t("deleteAccount")}
      </Button>
    );
  return (
    <div className={styles.confirm} role="group" aria-labelledby={titleId}>
      <p id={titleId} className={styles.title}>
        {t("deleteSure")}
      </p>
      <p>{t(warning)}</p>
      <div className={styles.actions}>
        <Button variant="plain" autoFocus disabled={busy} onClick={() => setAsking(false)}>
          {t(keep)}
        </Button>
        <Button variant="urgent" disabled={busy} onClick={confirm}>
          {t("deleteForGood")}
        </Button>
      </div>
      <StatusMessage message={message} busy={busy} />
    </div>
  );
}
