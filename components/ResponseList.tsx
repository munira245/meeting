"use client";

import type { QuestionResponse } from "@/lib/questions";
import { useDepartments } from "@/lib/useDepartments";
import { useLanguage } from "./LanguageProvider";
import styles from "./ResponseList.module.css";

export function ResponseList({ responses }: { responses: QuestionResponse[] }) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  return (
    <div>
      <h3 className={styles.title}>{t("responses")}</h3>
      {responses.length === 0 ? (
        <p className={styles.empty}>{t("noResponses")}</p>
      ) : (
        <ul className={styles.list}>
          {responses.map((r) => (
            <li key={r.id} className={styles.item}>
              <bdi className={styles.department}>{nameOf(r.department, lang)}</bdi>
              <p className={styles.text}>
                <bdi>{r.text}</bdi>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
