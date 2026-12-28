"use client";

import type { QuestionResponse } from "@/lib/questions";
import { localize } from "@/lib/schedule";
import { useLanguage } from "./LanguageProvider";
import styles from "./ResponseList.module.css";

export function ResponseList({ responses }: { responses: QuestionResponse[] }) {
  const { lang, t } = useLanguage();
  return (
    <div>
      <h3 className={styles.title}>{t("responses")}</h3>
      {responses.length === 0 ? (
        <p className={styles.empty}>{t("noResponses")}</p>
      ) : (
        <ul className={styles.list}>
          {responses.map((r) => (
            <li key={r.id} className={styles.item}>
              <bdi className={styles.department}>{localize(r.department, lang)}</bdi>
              <p className={styles.text}>
                <bdi>{localize(r.text, lang)}</bdi>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
