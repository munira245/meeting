"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { formatDate, inKuwait } from "@/lib/dates";
import { markChatRead, type Chat } from "@/lib/useChat";
import { ChatForm } from "./ChatForm";
import { ChatMessageBubble } from "./ChatMessageBubble";
import styles from "./ChatThread.module.css";
import { useLanguage } from "./LanguageProvider";

type Props = {
  person: string;
  own: number;
  chat: Chat;
  busy: boolean;
  onSend: (text: string) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
};

export function ChatThread({ person, own, chat, busy, onSend, onDelete }: Props) {
  const { lang, t } = useLanguage();
  const [failed, setFailed] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const { department, messages, unread } = chat;
  const lastId = messages.at(-1)?.id;

  // Show the newest message.
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [lastId]);

  // Messages count as read only while the person can see them.
  useEffect(() => {
    if (!unread || !lastId) return;
    const read = () => {
      if (!document.hidden) void markChatRead(person, department, lastId);
    };
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [person, department, unread, lastId]);

  const dayOf = (index: number) => (messages[index] ? inKuwait(messages[index].sentAt).date : "");

  return (
    <>
      <div ref={listRef} className={styles.messages} role="log" tabIndex={0} aria-label={t("chatMessages")}>
        {!messages.length && <p className={styles.empty}>{t("chatEmpty")}</p>}
        {messages.map((m, i) => (
          <Fragment key={m.id}>
            {dayOf(i) !== dayOf(i - 1) && <p className={styles.day}>{formatDate(dayOf(i), lang)}</p>}
            <ChatMessageBubble
              message={m}
              ours={m.from === own}
              busy={busy}
              onDelete={m.senderId === person ? async () => setFailed(!(await onDelete(m.id))) : undefined}
            />
          </Fragment>
        ))}
      </div>
      <ChatForm
        busy={busy}
        failed={failed}
        onSend={async (text) => {
          const sent = await onSend(text);
          setFailed(!sent);
          return sent;
        }}
      />
    </>
  );
}
