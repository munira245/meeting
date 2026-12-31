"use client";

import { formatNumber } from "@/lib/numbers";
import styles from "./CountTable.module.css";
import { useLanguage } from "./LanguageProvider";

/** Names with a count, the highest first. */
export function CountTable({ title, rows }: { title: string; rows: { name: string; count: number }[] }) {
  const { lang } = useLanguage();
  return (
    <table className={styles.table}>
      <caption className={styles.title}>{title}</caption>
      <tbody>
        {rows
          .toSorted((a, b) => b.count - a.count)
          .map((row) => (
            <tr key={row.name}>
              <th scope="row">
                <bdi>{row.name}</bdi>
              </th>
              <td>{formatNumber(row.count, lang)}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}
