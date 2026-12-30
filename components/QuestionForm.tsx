"use client";

import { useRef, useState, type FormEvent } from "react";
import { QUESTION_MAX, type QuestionInput } from "@/lib/questions";
import { useDepartments } from "@/lib/useDepartments";
import { useAccount } from "./AccountGate";
import { Button } from "./Button";
import { DepartmentField } from "./DepartmentField";
import { Field } from "./Field";
import { FixedField } from "./FixedField";
import { useLanguage } from "./LanguageProvider";
import styles from "./QuestionForm.module.css";

type Draft = { to: number | null; question: string };
const empty: Draft = { to: null, question: "" };

/** `onSend` answers true when the question was saved. The text stays in the form if it was not. */
type Props = { busy: boolean; onSend: (question: QuestionInput) => Promise<boolean> };

export function QuestionForm({ busy, onSend }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const from = useAccount().profile.department;
  const [draft, setDraft] = useState(empty);
  const [checked, setChecked] = useState(false);
  const toRef = useRef<HTMLSelectElement>(null);
  const questionRef = useRef<HTMLTextAreaElement>(null);

  const toProblem = draft.to === null
    ? "askToMissing"
    : from === draft.to
      ? "otherDepartment"
      : null;
  const noQuestion = !draft.question.trim();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const first = toProblem ? toRef : noQuestion ? questionRef : null;
    setChecked(Boolean(first));
    if (first) first.current?.focus();
    else if (draft.to && (await onSend({ from, to: draft.to, question: draft.question }))) setDraft(empty);
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-labelledby="ask-title">
      <h2 id="ask-title" className={styles.title}>
        {t("askTitle")}
      </h2>
      <FixedField label={t("department")} value={nameOf(from, lang)} />
      <DepartmentField
        label={t("askTo")}
        error={checked && toProblem ? t(toProblem) : undefined}
        value={draft.to}
        inputRef={toRef}
        onChange={(to) => setDraft({ ...draft, to })}
      />
      <Field label={t("question")} error={checked && noQuestion ? t("questionMissing") : undefined}>
        {(control) => (
          <textarea
            {...control}
            ref={questionRef}
            dir={draft.question ? "auto" : undefined}
            maxLength={QUESTION_MAX}
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
          />
        )}
      </Field>
      <p className={styles.note}>{t("privacy")}</p>
      <div>
        <Button type="submit" disabled={busy}>
          {t("sendQuestion")}
        </Button>
      </div>
    </form>
  );
}
