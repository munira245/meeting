"use client";

import type { TextKey } from "@/lib/i18n";
import { formatNumber } from "@/lib/numbers";
import { useDepartments } from "@/lib/useDepartments";
import { useNumbers } from "@/lib/useNumbers";
import { useVenues } from "@/lib/useVenues";
import { CardSection } from "./CardSection";
import { CountTable } from "./CountTable";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import styles from "./NumbersPanel.module.css";

const states: TextKey[] = ["waiting", "confirmed", "cancelled", "refused"];

/** Simple counts of all meetings. */
export function NumbersPanel() {
  const { lang, t } = useLanguage();
  const { data: numbers, failed } = useNumbers();
  const { departments } = useDepartments();
  const { venues } = useVenues();
  return (
    <CardSection title={t("numbers")}>
      {(!numbers || failed) && <LoadStatus failed={failed} />}
      {numbers && (
        <>
          <dl className={styles.totals}>
            {states.map((state) => (
              <div key={state} className={styles.total}>
                <dt>{t(state)}</dt>
                <dd className={styles.number}>{formatNumber(numbers[state as "waiting"], lang)}</dd>
              </div>
            ))}
          </dl>
          <p>{t("numbersNote")}</p>
          <div className={styles.tables}>
            <CountTable
              title={t("perDepartment")}
              rows={(departments ?? []).map((d) => ({ name: d.name[lang], count: numbers.departments[d.id] ?? 0 }))}
            />
            <CountTable
              title={t("perVenue")}
              rows={(venues ?? []).map((v) => ({ name: v.name[lang], count: numbers.venues[v.id] ?? 0 }))}
            />
          </div>
        </>
      )}
    </CardSection>
  );
}
