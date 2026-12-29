"use client";

import { useRef, useState, type FormEvent } from "react";
import { QUESTION_MAX } from "@/lib/questions";
import { Button } from "./Button";
import { Field } from "./Field";
import { useLanguage } from "./LanguageProvider";
import styles from "./InlineForm.module.css";

type Props = { busy: boolean; onSend: (text: string) => Promise<boolean> };

export function ResponseForm({ busy, onSend }: Props) {
  const { t } = useLanguage();
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const missing = !value.trim();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setChecked(missing);
    if (missing) ref.current?.focus();
    else if (await onSend(value)) setValue("");
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label={t("yourResponse")} error={checked && missing ? t("responseMissing") : undefined}>
        {(control) => (
          <textarea
            {...control}
            ref={ref}
            dir={value ? "auto" : undefined}
            maxLength={QUESTION_MAX}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        )}
      </Field>
      <div>
        <Button type="submit" disabled={busy}>
          {t("sendResponse")}
        </Button>
      </div>
    </form>
  );
}
