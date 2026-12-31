"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { TextKey } from "@/lib/i18n";
import { useAccount } from "./AccountGate";
import { Avatar } from "./Avatar";
import { useLanguage } from "./LanguageProvider";
import styles from "./PageNav.module.css";

const pages: { href: string; label: TextKey; managerOnly?: boolean }[] = [
  { href: "/", label: "homeTitle" },
  { href: "/questions", label: "questions" },
  { href: "/schedule", label: "navSchedule" },
  { href: "/meetings", label: "myMeetingsTitle" },
  { href: "/manager", label: "managerTitle", managerOnly: true },
  { href: "/profile", label: "profileTitle" },
];

export function PageNav() {
  const { t } = useLanguage();
  const path = usePathname();
  const { profile } = useAccount();
  const shown = pages.filter((p) => profile.manager || !p.managerOnly);
  return (
    <nav className={styles.nav} aria-label={t("pages")}>
      {shown.map((p) => (
        <Link
          key={p.href}
          href={p.href}
          className={styles.link}
          aria-current={path === p.href ? "page" : undefined}
        >
          {p.href === "/profile" && <Avatar person={profile} size="small" />}
          {t(p.label)}
        </Link>
      ))}
    </nav>
  );
}
