"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { MESSAGE_MAX } from "@/lib/useChat";
import { Button } from "./Button";
import styles from "./ChatForm.module.css";
import { useLanguage } from "./LanguageProvider";

type Props = { busy: boolean; failed: boolean; onSend: (text: string) => Promise<boolean> };

export function ChatForm({ busy, failed, onSend }: Props) {
  const { t } = useLanguage();
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    ref.current?.focus();
    const text = value;
    if (busy || !text.trim()) return;
    // Keep what the person typed when it could not be sent, or typed while it was being sent.
    if (await onSend(text)) setValue((now) => (now === text ? "" : now));
  }

  /** Enter sends. Shift and Enter starts a new line. */
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      {failed && (
        <p role="alert" className={styles.failed}>
          {t("saveFailed")}
        </p>
      )}
      <textarea
        ref={ref}
        autoFocus
        rows={2}
        dir={value ? "auto" : undefined}
        className={styles.input}
        aria-label={t("chatWrite")}
        placeholder={t("chatWrite")}
        maxLength={MESSAGE_MAX}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <Button type="submit" disabled={busy}>
        {t("chatSend")}
      </Button>
    </form>
  );
}
