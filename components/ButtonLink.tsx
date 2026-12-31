import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

/** A link that looks like a button. */
export function ButtonLink({ href, variant = "primary", children }: { href: string; variant?: "primary" | "plain"; children: ReactNode }) {
  return (
    <Link href={href} className={`${styles.button} ${styles.link} ${styles[variant]}`}>
      {children}
    </Link>
  );
}
