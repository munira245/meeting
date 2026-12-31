"use client";

import { useState } from "react";
import { text } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { LanguageSwitch } from "./LanguageSwitch";
import { Logo } from "./Logo";
import { SignInForm } from "./SignInForm";
import styles from "./SignInScreen.module.css";
import { SignUpForm } from "./SignUpForm";
import { TabGroup } from "./TabGroup";
import { ThemeSwitch } from "./ThemeSwitch";

const choices = [
  { id: "in", label: text.signIn },
  { id: "up", label: text.signUp },
] as const;

export function SignInScreen() {
  const { t } = useLanguage();
  const [choice, setChoice] = useState<"in" | "up">("in");
  return (
    <main className={styles.screen}>
      <div className={styles.bar}>
        <ThemeSwitch />
        <LanguageSwitch />
      </div>
      <Logo />
      <h1 className={styles.title}>{t("welcome")}</h1>
      <p className={styles.intro}>{t("signInIntro")}</p>
      <section className={styles.card}>
        <TabGroup label={t("account")} options={choices} active={choice} onChange={setChoice} />
        {choice === "in" ? <SignInForm /> : <SignUpForm />}
      </section>
    </main>
  );
}
