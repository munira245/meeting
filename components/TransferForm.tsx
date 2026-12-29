"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Question } from "@/lib/questions";
import { Button } from "./Button";
import { DepartmentField } from "./DepartmentField";
import { useLanguage } from "./LanguageProvider";
import styles from "./InlineForm.module.css";

type Props = { current: Question["to"]; busy: boolean; onTransfer: (to: number) => void };

export function TransferForm({ current, busy, onTransfer }: Props) {
  const { t } = useLanguage();
  const [to, setTo] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const ref = useRef<HTMLSelectElement>(null);
  const problem = to === null ? "transferMissing" : to === current ? "otherDepartment" : null;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setChecked(Boolean(problem));
    if (problem) ref.current?.focus();
    else if (to) onTransfer(to);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <DepartmentField
        label={t("transferTo")}
        error={checked && problem ? t(problem) : undefined}
        value={to}
        inputRef={ref}
        autoFocus
        onChange={setTo}
      />
      <div>
        <Button type="submit" disabled={busy}>
          {t("confirmTransfer")}
        </Button>
      </div>
    </form>
  );
}
