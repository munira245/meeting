"use client";

import Link from "next/link";
import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import type { Question, QuestionChange } from "@/lib/questions";
import { formatDate } from "@/lib/dates";
import type { SaveResult } from "@/lib/remoteStore";
import { formatHour, parseSlot, venues, type SlotId } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { useAccount } from "./AccountGate";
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
  onChange: (change: QuestionChange) => Promise<SaveResult>;
};

export function QuestionCard({ question, busy, onChange }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const [transferring, setTransferring] = useState(false);
  const [message, setMessage] = useState<TextKey | null>(null);
  const { from, to, movedFrom, status, responses, meeting } = question;
  const own = useAccount().profile.department;
  // Only the department that was asked can respond, change the status or transfer.
  const canAct = to === own;
  const canBook = status === "meeting" && !meeting && (canAct || from === own);
  const titleId = `question-${question.id}`;

  async function save(change: QuestionChange, saved: TextKey | null) {
    const result = await onChange(change);
    const ok = result === "ok";
    setMessage(ok ? saved : result === "missing" ? "questionMoved" : "saveFailed");
    if (ok && change.action !== "respond") setTransferring(false);
    return ok;
  }

  const describe = (slot: SlotId) => {
    const { venue, date, hour } = parseSlot(slot);
    const place = venues.find((v) => v.id === venue)?.label[lang];
    return `${place}, ${formatDate(date, lang)}, ${formatHour(hour, lang)}`;
  };

  const setStatus = (next: Question["status"]) => void save({ action: "status", status: next }, null);

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <div className={styles.top}>
        <p className={styles.departments}>
          <span>
            {t("from")} <bdi>{nameOf(from, lang)}</bdi>
          </span>
          <span>
            {t("to")} <bdi>{nameOf(to, lang)}</bdi>
          </span>
          {movedFrom && (
            <span>
              {t("movedFrom")} <bdi>{nameOf(movedFrom, lang)}</bdi>
            </span>
          )}
        </p>
        <StatusBadge status={status} />
      </div>

      <h3 id={titleId} className={styles.question}>
        <bdi>{question.question}</bdi>
      </h3>

      {meeting && (
        <p>
          {t("meetingBooked")} <strong>{describe(meeting)}</strong>
        </p>
      )}

      <ResponseList responses={responses} />
      {canAct && status !== "done" && (
        <ResponseForm busy={busy} onSend={(text) => save({ action: "respond", text }, "responseSent")} />
      )}

      {(canAct || canBook) && (
        <div className={styles.actions}>
          {canAct && status === "done" && (
            <Button variant="plain" disabled={busy} onClick={() => setStatus("open")}>
              {t("reopen")}
            </Button>
          )}
          {canAct && status !== "done" && (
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
            </>
          )}
          {canBook && (
            <Link href={`/schedule?question=${question.id}`} className={styles.book}>
              {t("newMeeting")}
            </Link>
          )}
        </div>
      )}
      {canAct && transferring && status !== "done" && (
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
