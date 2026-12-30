"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { TextKey } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import styles from "./PageNav.module.css";

const pages: { href: string; label: TextKey }[] = [
  { href: "/", label: "questionsTitle" },
  { href: "/schedule", label: "title" },
  { href: "/profile", label: "profileTitle" },
];

export function PageNav() {
  const { t } = useLanguage();
  const path = usePathname();
  return (
    <nav className={styles.nav} aria-label={t("pages")}>
      {pages.map((p) => (
        <Link
          key={p.href}
          href={p.href}
          className={styles.link}
          aria-current={path === p.href ? "page" : undefined}
        >
          {t(p.label)}
        </Link>
      ))}
    </nav>
  );
}
