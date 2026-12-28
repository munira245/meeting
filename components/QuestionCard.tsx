"use client";

import Link from "next/link";
import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import type { Question, QuestionChange } from "@/lib/questions";
import { localize } from "@/lib/schedule";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import { ResponseForm } from "./ResponseForm";
import { ResponseList } from "./ResponseList";
import { StatusBadge } from "./StatusBadge";
import { StatusMessage } from "./StatusMessage";
import { TransferForm } from "./TransferForm";
import styles from "./QuestionCard.module.css";

type Props = {
  question: Question;
  busy: boolean;
  /** Answers true when the change was saved. */
  onChange: (change: QuestionChange) => Promise<boolean>;
};

export function QuestionCard({ question, busy, onChange }: Props) {
  const { lang, t } = useLanguage();
  const [transferring, setTransferring] = useState(false);
  const [message, setMessage] = useState<TextKey | null>(null);
  const { from, to, movedFrom, status, responses } = question;
  const titleId = `question-${question.id}`;

  async function save(change: QuestionChange, saved: TextKey | null) {
    const ok = await onChange(change);
    setMessage(ok ? saved : "saveFailed");
    if (ok && change.action !== "respond") setTransferring(false);
    return ok;
  }

  const setStatus = (next: Question["status"]) => void save({ action: "status", status: next }, null);

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <div className={styles.top}>
        <p className={styles.departments}>
          <span>
            {t("from")} <bdi>{localize(from, lang)}</bdi>
          </span>
          <span>
            {t("to")} <bdi>{localize(to, lang)}</bdi>
          </span>
          {movedFrom && (
            <span>
              {t("movedFrom")} <bdi>{localize(movedFrom, lang)}</bdi>
            </span>
          )}
        </p>
        <StatusBadge status={status} />
      </div>

      <h3 id={titleId} className={styles.question}>
        <bdi>{localize(question.question, lang)}</bdi>
      </h3>

      <ResponseList responses={responses} />
      {status !== "done" && (
        <ResponseForm busy={busy} onSend={(text) => save({ action: "respond", text }, "responseSent")} />
      )}

      <div className={styles.actions}>
        {status === "done" ? (
          <Button variant="plain" disabled={busy} onClick={() => setStatus("open")}>
            {t("reopen")}
          </Button>
        ) : (
          <>
            <Button variant="plain" disabled={busy} onClick={() => setStatus("done")}>
              {t("done")}
            </Button>
            <Button
              variant="plain"
              disabled={busy}
              onClick={() => setStatus(status === "meeting" ? "open" : "meeting")}
            >
              {t(status === "meeting" ? "meetingNotRequired" : "meetingRequired")}
            </Button>
            <Button
              variant="plain"
              aria-expanded={transferring}
              disabled={busy}
              onClick={() => setTransferring(!transferring)}
            >
              {t("transfer")}
            </Button>
            {status === "meeting" && (
              <Link href="/schedule" className={styles.book}>
                {t("newMeeting")}
              </Link>
            )}
          </>
        )}
      </div>
      {transferring && status !== "done" && (
        <TransferForm
          current={to}
          busy={busy}
          onTransfer={(next) => void save({ action: "transfer", to: next }, "transferred")}
        />
      )}
      <StatusMessage message={message} busy={busy} />
    </article>
  );
}
