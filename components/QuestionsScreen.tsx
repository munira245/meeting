"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import type { QuestionInput } from "@/lib/questions";
import { useDepartments } from "@/lib/useDepartments";
import { useMeetings } from "@/lib/useMeetings";
import { useQuestions } from "@/lib/useQuestions";
import { BookPrompt } from "./BookPrompt";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { PageHeader } from "./PageHeader";
import { QuestionCard } from "./QuestionCard";
import { QuestionForm } from "./QuestionForm";
import { ReminderWatcher } from "./ReminderWatcher";
import { StatusMessage } from "./StatusMessage";
import styles from "./QuestionsScreen.module.css";

export function QuestionsScreen() {
  const { t } = useLanguage();
  const { questions, failed, busy, ask, change } = useQuestions();
  const { meetings } = useMeetings();
  const departments = useDepartments();
  const ready = questions !== null && departments.departments !== null;
  const [message, setMessage] = useState<TextKey | null>(null);

  async function send(question: QuestionInput) {
    const ok = (await ask(question)).result === "ok";
    setMessage(ok ? "questionSent" : "saveFailed");
    return ok;
  }

  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings ?? {}} />
      <PageHeader title="questionsTitle" intro="questionsIntro" />
      <BookPrompt />
      {(!ready || failed) && <LoadStatus failed={failed || departments.failed} />}
      <div className={styles.content}>
        <div className={styles.side}>
          <StatusMessage message={message} busy={busy} />
          <QuestionForm busy={busy} onSend={send} />
        </div>
        <section className={styles.list} aria-labelledby="questions-title">
          <h2 id="questions-title" className={styles.title}>
            {t("questions")}
          </h2>
          {ready && questions.length === 0 && <p>{t("noQuestions")}</p>}
          {ready && questions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              busy={busy}
              onChange={async (c) => (await change(q, c)).result}
            />
          ))}
        </section>
      </div>
    </main>
  );
}
