"use client";

import { formatNumber } from "@/lib/numbers";
import type { Chat } from "@/lib/useChat";
import { useDepartments } from "@/lib/useDepartments";
import styles from "./ChatList.module.css";
import { useLanguage } from "./LanguageProvider";

type Props = { chats: Chat[]; own: number; onOpen: (department: number) => void };

/** Every department to chat with. The newest chats come first. */
export function ChatList({ chats, own, onOpen }: Props) {
  const { lang, t } = useLanguage();
  const { departments, nameOf } = useDepartments();
  const started = new Set(chats.map((c) => c.department));
  const others = (departments ?? [])
    .filter((d) => d.id !== own && !d.hidden && !started.has(d.id))
    .map((d): Chat => ({ department: d.id, messages: [], unread: 0 }));
  return (
    <div className={styles.scroll}>
      <p className={styles.intro}>{t("chatIntro")}</p>
      <ul className={styles.list}>
        {[...chats, ...others].map(({ department, messages, unread }) => {
          const last = messages.at(-1);
          return (
            <li key={department}>
              <button type="button" className={styles.item} onClick={() => onOpen(department)}>
                <span className={styles.name}>
                  <bdi>{nameOf(department, lang)}</bdi>
                </span>
                {unread > 0 && (
                  <span className={styles.count}>
                    {formatNumber(unread, lang)} {t("chatNew")}
                  </span>
                )}
                {last && (
                  <span className={styles.last}>
                    <bdi>{last.deleted ? t("messageDeleted") : last.text}</bdi>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
