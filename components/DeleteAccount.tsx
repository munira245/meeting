"use client";

import { useState } from "react";
import { deleteAccount } from "@/lib/account";
import type { TextKey } from "@/lib/i18n";
import { Button } from "./Button";
import styles from "./DeleteAccount.module.css";
import { useLanguage } from "./LanguageProvider";
import { StatusMessage } from "./StatusMessage";

/** Asks once more before the account is deleted for good. */
export function DeleteAccount() {
  const { t } = useLanguage();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<TextKey | null>(null);

  async function confirm() {
    setBusy(true);
    const ok = await deleteAccount();
    setBusy(false);
    if (!ok) setMessage("saveFailed");
  }

  if (!asking)
    return (
      <Button variant="danger" onClick={() => setAsking(true)}>
        {t("deleteAccount")}
      </Button>
    );
  return (
    <div className={styles.confirm} role="group" aria-labelledby="delete-title">
      <p id="delete-title" className={styles.title}>
        {t("deleteSure")}
      </p>
      <p>{t("deleteWarning")}</p>
      <div className={styles.actions}>
        <Button variant="plain" autoFocus disabled={busy} onClick={() => setAsking(false)}>
          {t("keepAccount")}
        </Button>
        <Button variant="urgent" disabled={busy} onClick={confirm}>
          {t("deleteForGood")}
        </Button>
      </div>
      <StatusMessage message={message} busy={busy} />
    </div>
  );
}
