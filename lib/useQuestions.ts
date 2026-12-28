"use client";

import type { Question, QuestionChange, QuestionInput } from "./questions";
import { useShared } from "./useShared";

export function useQuestions(initial: Question[]) {
  const { data, busy, change } = useShared("/api/questions", "questions", initial);
  return {
    questions: data,
    busy,
    ask: (q: QuestionInput) => change("", "POST", q),
    change: (id: number, c: QuestionChange) => change(`/${id}`, "PATCH", c),
  };
}
