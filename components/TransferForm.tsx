"use client";

import { useRef, useState, type FormEvent } from "react";
import { sameDepartment, type Question } from "@/lib/questions";
import { Button } from "./Button";
import { DepartmentField } from "./DepartmentField";
import { useLanguage } from "./LanguageProvider";
import styles from "./InlineForm.module.css";

type Props = { current: Question["to"]; onTransfer: (to: string) => void };

export function TransferForm({ current, onTransfer }: Props) {
  const { t } = useLanguage();
  const [to, setTo] = useState("");
  const [checked, setChecked] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const problem = !to.trim() ? "transferMissing" : sameDepartment(to, current) ? "otherDepartment" : null;

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(Boolean(problem));
    if (problem) ref.current?.focus();
    else onTransfer(to);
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
        <Button type="submit">
          {t("confirmTransfer")}
        </Button>
      </div>
    </form>
  );
}
