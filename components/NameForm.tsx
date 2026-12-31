"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Localized, TextKey } from "@/lib/i18n";
import { NAME_MAX } from "@/lib/schedule";
import { Button } from "./Button";
import styles from "./InlineForm.module.css";
import { useLanguage } from "./LanguageProvider";
import { TextField } from "./TextField";

const empty: Localized = { en: "", ar: "" };

type Props = {
  busy: boolean;
  start?: Localized;
  submit: TextKey;
  /** Answers whether it was saved. */
  onSave: (name: Localized) => Promise<boolean>;
  onClose?: () => void;
};

/** A name in both languages, because every screen can be in either one. */
export function NameForm({ busy, start = empty, submit, onSave, onClose }: Props) {
  const { t } = useLanguage();
  const [name, setName] = useState(start);
  const [checked, setChecked] = useState(false);
  const enRef = useRef<HTMLInputElement>(null);
  const arRef = useRef<HTMLInputElement>(null);
  const noEn = !name.en.trim();
  const noAr = !name.ar.trim();

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setChecked(noEn || noAr);
    if (noEn || noAr) (noEn ? enRef : arRef).current?.focus();
    else if (await onSave(name)) setName(start === empty ? empty : name);
  }

  return (
    <form className={`${styles.form} ${styles.wide}`} onSubmit={save} noValidate>
      <TextField
        label={t("nameEn")}
        error={checked && noEn ? t("nameMissing") : undefined}
        dir="ltr"
        autoComplete="off"
        maxLength={NAME_MAX}
        value={name.en}
        inputRef={enRef}
        onChange={(en) => setName({ ...name, en })}
      />
      <TextField
        label={t("nameAr")}
        error={checked && noAr ? t("nameMissing") : undefined}
        dir="rtl"
        autoComplete="off"
        maxLength={NAME_MAX}
        value={name.ar}
        inputRef={arRef}
        onChange={(ar) => setName({ ...name, ar })}
      />
      <div className={styles.actions}>
        <Button type="submit" disabled={busy}>
          {t(submit)}
        </Button>
        {onClose && (
          <Button variant="plain" disabled={busy} onClick={onClose}>
            {t("cancel")}
          </Button>
        )}
      </div>
    </form>
  );
}
