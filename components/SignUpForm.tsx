"use client";

import { useRef, useState, type FormEvent } from "react";
import { isEmail, PASSWORD_MIN, PHONE_LENGTH, signUp } from "@/lib/account";
import type { TextKey } from "@/lib/i18n";
import { NAME_MAX } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import styles from "./AccountForm.module.css";
import { Button } from "./Button";
import { DepartmentField } from "./DepartmentField";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { PhoneField } from "./PhoneField";
import { TextField } from "./TextField";

type Draft = { name: string; email: string; password: string; department: number | null; phone: string };
const empty: Draft = { name: "", email: "", password: "", department: null, phone: "" };

export function SignUpForm() {
  const { t } = useLanguage();
  const { failed } = useDepartments();
  const [draft, setDraft] = useState(empty);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<TextKey | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const departmentRef = useRef<HTMLSelectElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const noName = !draft.name.trim();
  const noEmail = !isEmail(draft.email);
  const shortPassword = draft.password.length < PASSWORD_MIN;
  const noDepartment = draft.department === null;
  const noPhone = draft.phone.length !== PHONE_LENGTH;
  const change = (part: Partial<Draft>) => setDraft({ ...draft, ...part });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const first = noName
      ? nameRef
      : noEmail
        ? emailRef
        : shortPassword
          ? passwordRef
          : noDepartment
            ? departmentRef
            : noPhone
              ? phoneRef
              : null;
    setChecked(Boolean(first));
    setProblem(null);
    if (first || draft.department === null) return first?.current?.focus();
    setBusy(true);
    setProblem(await signUp({ ...draft, department: draft.department }));
    setBusy(false);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-label={t("signUp")}>
      <p className={styles.note}>{t("signUpPrivacy")}</p>
      <TextField
        label={t("name")}
        error={checked && noName ? t("nameMissing") : undefined}
        dir="auto"
        autoComplete="name"
        maxLength={NAME_MAX}
        value={draft.name}
        inputRef={nameRef}
        onChange={(name) => change({ name })}
      />
      <TextField
        label={t("email")}
        error={checked && noEmail ? t("emailMissing") : undefined}
        type="email"
        dir="ltr"
        autoComplete="email"
        value={draft.email}
        inputRef={emailRef}
        onChange={(email) => change({ email })}
      />
      <TextField
        label={t("password")}
        error={checked && shortPassword ? t("passwordShort") : undefined}
        type="password"
        dir="ltr"
        autoComplete="new-password"
        value={draft.password}
        inputRef={passwordRef}
        onChange={(password) => change({ password })}
      />
      <DepartmentField
        label={t("department")}
        error={checked && noDepartment ? t("departmentMissing") : undefined}
        value={draft.department}
        inputRef={departmentRef}
        onChange={(department) => change({ department })}
      />
      {failed && <LoadStatus failed />}
      <PhoneField
        error={checked && noPhone ? t("phoneMissing") : undefined}
        value={draft.phone}
        inputRef={phoneRef}
        onChange={(phone) => change({ phone })}
      />
      <p role="alert" className={styles.problem}>
        {problem && t(problem)}
      </p>
      <div>
        <Button type="submit" disabled={busy}>
          {t("signUp")}
        </Button>
      </div>
    </form>
  );
}
