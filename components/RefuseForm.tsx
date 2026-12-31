"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import styles from "./InlineForm.module.css";
import { TextField } from "./TextField";

const REASON_MAX = 200;

type Props = { busy: boolean; onRefuse: (reason: string) => void; onClose: () => void };

export function RefuseForm({ busy, onRefuse, onClose }: Props) {
  const { t } = useLanguage();
  const [reason, setReason] = useState("");
  const [checked, setChecked] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const missing = !reason.trim();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setChecked(missing);
    if (missing) ref.current?.focus();
    else onRefuse(reason);
  }

  return (
    <form className={`${styles.form} ${styles.wide}`} onSubmit={submit} noValidate>
      <TextField
        label={t("refuseWhy")}
        error={checked && missing ? t("refuseMissing") : undefined}
        dir={reason ? "auto" : undefined}
        autoFocus
        maxLength={REASON_MAX}
        value={reason}
        inputRef={ref}
        onChange={setReason}
      />
      <div className={styles.actions}>
        <Button type="submit" variant="urgent" disabled={busy}>
          {t("refuseMeeting")}
        </Button>
        <Button variant="plain" disabled={busy} onClick={onClose}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}
