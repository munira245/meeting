"use client";

import { useTheme } from "@/lib/useTheme";
import { useLanguage } from "./LanguageProvider";
import { ThemeIcon } from "./ThemeIcon";
import styles from "./ThemeSwitch.module.css";

/** Shows the look that a press switches to. */
export function ThemeSwitch() {
  const { t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  const label = t(next === "dark" ? "useDark" : "useLight");
  return (
    <button type="button" className={styles.button} aria-label={label} title={label} onClick={() => setTheme(next)}>
      <ThemeIcon theme={next} />
    </button>
  );
}
