"use client";

import { formatHijri } from "@/lib/dayInfo";
import { formatClock } from "@/lib/schedule";
import { useDayInfo } from "@/lib/useDayInfo";
import { useLanguage } from "./LanguageProvider";
import styles from "./DayCard.module.css";

export function DayCard({ date }: { date: string }) {
  const { lang, t } = useLanguage();
  const { info, failed } = useDayInfo(date);
  return (
    <div className={styles.card} role="group" aria-label={t("dayDetails")}>
      {info ? (
        <>
          <p className={styles.hijri}>{formatHijri(info.hijri, lang)}</p>
          <dl className={styles.prayers}>
            <div>
              <dt>{t("dhuhr")}</dt>
              <dd>{formatClock(info.dhuhr, lang)}</dd>
            </div>
            <div>
              <dt>{t("asr")}</dt>
              <dd>{formatClock(info.asr, lang)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className={styles.note}>{t(failed ? "dayFailed" : "loading")}</p>
      )}
    </div>
  );
}
