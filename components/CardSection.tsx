import { useId, type ReactNode } from "react";
import styles from "./CardSection.module.css";

/** A titled part of a screen that holds a grid of cards. */
export function CardSection({ title, count, children }: { title: string; count?: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
        {count && <span className={styles.count}> ({count})</span>}
      </h2>
      {children}
    </section>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function Card({ children }: { children: ReactNode }) {
  return <li className={styles.card}>{children}</li>;
}
