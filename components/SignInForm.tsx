"use client";

import { useRef, useState, type FormEvent } from "react";
import { isEmail, signIn } from "@/lib/account";
import type { TextKey } from "@/lib/i18n";
import styles from "./AccountForm.module.css";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import { TextField } from "./TextField";

export function SignInForm() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<TextKey | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const noEmail = !isEmail(email);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const first = noEmail ? emailRef : !password ? passwordRef : null;
    setChecked(Boolean(first));
    setProblem(null);
    if (first) return first.current?.focus();
    setBusy(true);
    setProblem(await signIn(email, password));
    setBusy(false);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-label={t("signIn")}>
      <TextField
        label={t("email")}
        error={checked && noEmail ? t("emailMissing") : undefined}
        type="email"
        dir="ltr"
        autoComplete="email"
        value={email}
        inputRef={emailRef}
        onChange={setEmail}
      />
      <TextField
        label={t("password")}
        error={checked && !password ? t("passwordMissing") : undefined}
        type="password"
        dir="ltr"
        autoComplete="current-password"
        value={password}
        inputRef={passwordRef}
        onChange={setPassword}
      />
      <p role="alert" className={styles.problem}>
        {problem && t(problem)}
      </p>
      <div>
        <Button type="submit" disabled={busy}>
          {t("signIn")}
        </Button>
      </div>
    </form>
  );
}
