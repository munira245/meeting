"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { useMeetings } from "@/lib/useMeetings";
import { useQuestions } from "@/lib/useQuestions";
import { useLanguage } from "./LanguageProvider";
import { PageHeader } from "./PageHeader";
import { QuestionCard } from "./QuestionCard";
import { QuestionForm } from "./QuestionForm";
import { ReminderWatcher } from "./ReminderWatcher";
import { StatusMessage } from "./StatusMessage";
import styles from "./QuestionsScreen.module.css";

export function QuestionsScreen() {
  const { t } = useLanguage();
  const { questions, ask, change } = useQuestions();
  const { meetings } = useMeetings();
  const [message, setMessage] = useState<TextKey | null>(null);

  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings} />
      <PageHeader title="questionsTitle" intro="questionsIntro" />
      <div className={styles.content}>
        <div className={styles.side}>
          <StatusMessage message={message} />
          <QuestionForm
            onSend={(question) => {
              ask(question);
              setMessage("questionSent");
            }}
          />
        </div>
        <section className={styles.list} aria-labelledby="questions-title">
          <h2 id="questions-title" className={styles.title}>
            {t("questions")}
          </h2>
          {questions.length === 0 && <p>{t("noQuestions")}</p>}
          {questions.map((q) => (
            <QuestionCard key={q.id} question={q} onChange={(c) => change(q.id, c)} />
          ))}
        </section>
      </div>
    </main>
  );
}
