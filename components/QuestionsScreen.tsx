"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import type { Question, QuestionInput } from "@/lib/questions";
import type { Meetings } from "@/lib/schedule";
import { useMeetings } from "@/lib/useMeetings";
import { useQuestions } from "@/lib/useQuestions";
import { useLanguage } from "./LanguageProvider";
import { PageHeader } from "./PageHeader";
import { QuestionCard } from "./QuestionCard";
import { QuestionForm } from "./QuestionForm";
import { ReminderWatcher } from "./ReminderWatcher";
import { StatusMessage } from "./StatusMessage";
import styles from "./QuestionsScreen.module.css";

type Props = { initialQuestions: Question[]; initialMeetings: Meetings };

export function QuestionsScreen({ initialQuestions, initialMeetings }: Props) {
  const { t } = useLanguage();
  const { questions, busy, ask, change } = useQuestions(initialQuestions);
  const { meetings } = useMeetings(initialMeetings);
  const [message, setMessage] = useState<TextKey | null>(null);

  async function send(question: QuestionInput) {
    const ok = (await ask(question)).result === "ok";
    setMessage(ok ? "questionSent" : "saveFailed");
    return ok;
  }

  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings} />
      <PageHeader title="questionsTitle" intro="questionsIntro" />
      <div className={styles.content}>
        <div className={styles.side}>
          <StatusMessage message={message} busy={busy} />
          <QuestionForm busy={busy} onSend={send} />
        </div>
        <section className={styles.list} aria-labelledby="questions-title">
          <h2 id="questions-title" className={styles.title}>
            {t("questions")}
          </h2>
          {questions.length === 0 && <p>{t("noQuestions")}</p>}
          {questions.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              busy={busy}
              onChange={async (c) => (await change(q.id, c)).result === "ok"}
            />
          ))}
        </section>
      </div>
    </main>
  );
}
