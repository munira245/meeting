"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveNotificationsSeen } from "@/lib/account";
import type { TextKey } from "@/lib/i18n";
import { formatNumber } from "@/lib/numbers";
import { formatMoment } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { useNotifications, type Notice } from "@/lib/useNotifications";
import { useVenues } from "@/lib/useVenues";
import { useAccount } from "./AccountGate";
import { BellIcon } from "./BellIcon";
import { useLanguage } from "./LanguageProvider";
import styles from "./NotificationBell.module.css";

const titles: Record<Notice["kind"], TextKey> = {
  question: "newQuestionFrom",
  response: "newResponseFrom",
  confirmed: "noticeConfirmed",
  refused: "noticeRefused",
};

/** Shows what happened since the person last looked. */
export function NotificationBell() {
  const { lang, t } = useLanguage();
  const { profile, setProfile } = useAccount();
  const { nameOf } = useDepartments();
  const { describe } = useVenues();
  const notices = useNotifications(profile.department);
  // While the list is open: the time the person had looked before, to mark what is new.
  const [openSince, setOpenSince] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = openSince !== null;

  const isNew = (notice: Notice, since: string) => Date.parse(notice.at) > Date.parse(since);
  const unread = notices.filter((n) => isNew(n, profile.notificationsSeenAt)).length;

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpenSince(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenSince(null);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (open) return setOpenSince(null);
    setOpenSince(profile.notificationsSeenAt);
    if (!unread) return;
    const seenAt = notices[0].at;
    setProfile({ ...profile, notificationsSeenAt: seenAt });
    void saveNotificationsSeen(profile.id, seenAt);
  }

  return (
    <div ref={boxRef} className={styles.box}>
      <button
        ref={buttonRef}
        type="button"
        className={styles.bell}
        aria-expanded={open}
        aria-label={unread ? `${t("notifications")}: ${formatNumber(unread, lang)}` : t("notifications")}
        onClick={toggle}
      >
        <BellIcon filled={unread > 0} />
        {unread > 0 && <span className={styles.count}>{formatNumber(unread, lang)}</span>}
      </button>
      {openSince !== null && (
        <section className={styles.panel} aria-label={t("notifications")}>
          <h2 className={styles.title}>{t("notifications")}</h2>
          {!notices.length && <p>{t("noNotifications")}</p>}
          <ul className={styles.list}>
            {notices.map((n) => (
              <li key={n.id}>
                <Link
                  href={n.href}
                  className={`${styles.item} ${isNew(n, openSince) ? styles.fresh : ""}`}
                  onClick={() => setOpenSince(null)}
                >
                  <span className={styles.what}>
                    {t(titles[n.kind])} <bdi>{"slot" in n ? describe(n.slot, lang) : nameOf(n.department, lang)}</bdi>
                  </span>
                  <bdi className={styles.detail}>{n.detail}</bdi>
                  <span className={styles.time}>{formatMoment(n.at, lang)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
