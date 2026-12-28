"use client";

import { addDays, formatDate } from "@/lib/dates";
import { days } from "@/lib/schedule";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import styles from "./WeekNav.module.css";

type Props = {
  /** The Sunday of the week on screen. */
  week: string;
  first: string;
  last: string;
  onMove: (weeks: 1 | -1) => void;
};

export function WeekNav({ week, first, last, onMove }: Props) {
  const { lang, t } = useLanguage();
  const end = addDays(week, days.length - 1);
  return (
    <div className={styles.nav} role="group" aria-label={t("week")}>
      <Button variant="plain" disabled={week <= first} onClick={() => onMove(-1)}>
        {t("previousWeek")}
      </Button>
      <p className={styles.range} aria-live="polite">
        {formatDate(week, lang, week.slice(0, 4) !== end.slice(0, 4))} – {formatDate(end, lang)}
      </p>
      <Button variant="plain" disabled={week >= last} onClick={() => onMove(1)}>
        {t("nextWeek")}
      </Button>
    </div>
  );
}
