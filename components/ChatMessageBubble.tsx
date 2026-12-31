"use client";

import { useState } from "react";
import { inKuwait } from "@/lib/dates";
import { formatClock } from "@/lib/schedule";
import type { ChatMessage } from "@/lib/useChat";
import styles from "./ChatMessageBubble.module.css";
import { useLanguage } from "./LanguageProvider";

type Props = {
  message: ChatMessage;
  /** Written by someone in the person's own department. */
  ours: boolean;
  busy: boolean;
  /** Only for messages that the person wrote. */
  onDelete?: () => void;
};

export function ChatMessageBubble({ message, ours, busy, onDelete }: Props) {
  const { lang, t } = useLanguage();
  const [asking, setAsking] = useState(false);
  const { senderName, text, sentAt, deleted } = message;
  return (
    <article className={`${styles.bubble} ${ours ? styles.ours : ""}`}>
      <p className={styles.sender}>
        <bdi>{senderName}</bdi>
      </p>
      {deleted ? (
        <p className={styles.deleted}>{t("messageDeleted")}</p>
      ) : (
        <p dir="auto" className={styles.text}>
          {text}
        </p>
      )}
      <div className={styles.foot}>
        <span>{formatClock(inKuwait(sentAt).time, lang)}</span>
        {onDelete && !deleted && !asking && (
          <button
            type="button"
            className={styles.action}
            disabled={busy}
            aria-label={`${t("deleteMessage")}: ${text}`}
            onClick={() => setAsking(true)}
          >
            {t("deleteMessage")}
          </button>
        )}
        {onDelete && !deleted && asking && (
          <>
            <button type="button" className={`${styles.action} ${styles.sure}`} disabled={busy} onClick={onDelete}>
              {t("deleteMessageSure")}
            </button>
            <button type="button" autoFocus className={styles.action} disabled={busy} onClick={() => setAsking(false)}>
              {t("deleteMessageKeep")}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
