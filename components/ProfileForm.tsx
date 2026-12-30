"use client";

import { useRef, useState, type FormEvent } from "react";
import { PHONE_LENGTH, saveProfile } from "@/lib/account";
import type { TextKey } from "@/lib/i18n";
import { NAME_MAX } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { useAccount } from "./AccountGate";
import styles from "./AccountForm.module.css";
import { Button } from "./Button";
import { FixedField } from "./FixedField";
import { useLanguage } from "./LanguageProvider";
import { PhoneField } from "./PhoneField";
import { StatusMessage } from "./StatusMessage";
import { TextField } from "./TextField";

export function ProfileForm() {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const { profile, setProfile } = useAccount();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState<TextKey | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const noName = !name.trim();
  const noPhone = phone.length !== PHONE_LENGTH;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const first = noName ? nameRef : noPhone ? phoneRef : null;
    setChecked(Boolean(first));
    setMessage(null);
    if (first) return first.current?.focus();
    setBusy(true);
    const ok = await saveProfile(profile.id, name, phone);
    setBusy(false);
    setMessage(ok ? "savedDone" : "saveFailed");
    if (ok) setProfile({ ...profile, name: name.trim(), phone });
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-label={t("profileTitle")}>
      <TextField
        label={t("name")}
        error={checked && noName ? t("nameMissing") : undefined}
        dir="auto"
        autoComplete="name"
        maxLength={NAME_MAX}
        value={name}
        inputRef={nameRef}
        onChange={setName}
      />
      <PhoneField
        error={checked && noPhone ? t("phoneMissing") : undefined}
        value={phone}
        inputRef={phoneRef}
        onChange={setPhone}
      />
      <FixedField label={t("email")} value={profile.email} />
      <FixedField label={t("department")} value={nameOf(profile.department, lang)} />
      <FixedField label={t("password")} value="••••••••" note={t("passwordHidden")} />
      <div>
        <Button type="submit" disabled={busy}>
          {t("save")}
        </Button>
      </div>
      <StatusMessage message={message} busy={busy} />
    </form>
  );
}
