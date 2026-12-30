"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { TextKey } from "@/lib/i18n";
import { useAccount } from "./AccountGate";
import { useLanguage } from "./LanguageProvider";
import styles from "./PageNav.module.css";

const pages: { href: string; label: TextKey; managerOnly?: boolean }[] = [
  { href: "/", label: "questionsTitle" },
  { href: "/schedule", label: "title" },
  { href: "/manager", label: "managerTitle", managerOnly: true },
  { href: "/profile", label: "profileTitle" },
];

export function PageNav() {
  const { t } = useLanguage();
  const path = usePathname();
  const { manager } = useAccount().profile;
  const shown = pages.filter((p) => manager || !p.managerOnly);
  return (
    <nav className={styles.nav} aria-label={t("pages")}>
      {shown.map((p) => (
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
