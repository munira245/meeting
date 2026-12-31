"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/numbers";
import { useChat } from "@/lib/useChat";
import { useDepartments } from "@/lib/useDepartments";
import { useAccount } from "./AccountGate";
import styles from "./ChatBox.module.css";
import { ChatIcon } from "./ChatIcon";
import { ChatList } from "./ChatList";
import { ChatThread } from "./ChatThread";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";

/** The round button in the corner of every page, and the chat that it opens. */
export function ChatBox() {
  const { lang, t } = useLanguage();
  const { profile } = useAccount();
  const { nameOf } = useDepartments();
  const { chats, failed, busy, send, remove } = useChat(profile);
  const [open, setOpen] = useState(false);
  /** The department in the open chat. null shows the list. */
  const [active, setActive] = useState<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const unread = (chats ?? []).reduce((sum, chat) => sum + chat.unread, 0);

  function close() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* Keeps the end of the page clear of the button. */}
      <div className={styles.space} />
      <button
        ref={buttonRef}
        type="button"
        className={styles.launcher}
        aria-expanded={open}
        aria-label={unread ? `${t("chat")}: ${formatNumber(unread, lang)}` : t("chat")}
        onClick={() => setOpen(!open)}
      >
        <ChatIcon />
        {unread > 0 && <span className={styles.count}>{formatNumber(unread, lang)}</span>}
      </button>
      {open && (
        <section className={styles.panel} aria-label={t("chat")}>
          <header className={styles.header}>
            {active !== null && (
              <button type="button" className={styles.tool} onClick={() => setActive(null)}>
                {t("chatBack")}
              </button>
            )}
            <h2 className={styles.title}>{active === null ? t("chat") : <bdi>{nameOf(active, lang)}</bdi>}</h2>
            <button type="button" className={styles.tool} onClick={close}>
              {t("chatClose")}
            </button>
          </header>
          {(!chats || failed) && <LoadStatus failed={failed} />}
          {chats && active === null && <ChatList chats={chats} own={profile.department} onOpen={setActive} />}
          {chats && active !== null && (
            <ChatThread
              key={active}
              person={profile.id}
              own={profile.department}
              chat={chats.find((c) => c.department === active) ?? { department: active, messages: [], unread: 0 }}
              busy={busy}
              onSend={async (text) => (await send(active, text)).result === "ok"}
              onDelete={async (id) => (await remove(id)).result === "ok"}
            />
          )}
        </section>
      )}
    </>
  );
}
