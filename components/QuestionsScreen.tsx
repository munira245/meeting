"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { formatNumber } from "@/lib/numbers";
import { filterQuestions, noFilter, type QuestionInput } from "@/lib/questions";
import { useDepartments } from "@/lib/useDepartments";
import { useMeetings } from "@/lib/useMeetings";
import { useQuestions } from "@/lib/useQuestions";
import { useAccount } from "./AccountGate";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { PageHeader } from "./PageHeader";
import { QuestionCard } from "./QuestionCard";
import { QuestionFilters } from "./QuestionFilters";
import { QuestionForm } from "./QuestionForm";
import { ReminderWatcher } from "./ReminderWatcher";
import { StatusMessage } from "./StatusMessage";
import styles from "./QuestionsScreen.module.css";

/** `mine` starts with only the questions of the person's own department. */
export function QuestionsScreen({ mine }: { mine: boolean }) {
  const { lang, t } = useLanguage();
  const { questions, failed, busy, ask, change } = useQuestions();
  const { meetings } = useMeetings();
  const departments = useDepartments();
  const ready = questions !== null && departments.departments !== null;
  const own = useAccount().profile.department;
  const [filter, setFilter] = useState({ ...noFilter, mine });
  const shown = filterQuestions(questions ?? [], filter, own);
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
          {ready && questions.length > 0 && (
            <>
              <QuestionFilters filter={filter} onChange={setFilter} />
              <p role="status">{`${t("shown")} ${formatNumber(shown.length, lang)} / ${formatNumber(questions.length, lang)}`}</p>
            </>
          )}
          {ready && shown.length === 0 && <p>{t(questions.length ? "noMatches" : "noQuestions")}</p>}
          {ready && shown.map((q) => (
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
