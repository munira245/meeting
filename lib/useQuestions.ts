"use client";

import { useSyncExternalStore } from "react";
import { browserStore } from "./browserStore";
import { sampleQuestions, type Question, type QuestionChange, type QuestionInput } from "./questions";

// The newest question is first.
const samples: Question[] = sampleQuestions
  .map(({ response, status = "open", ...q }, i) => ({
    ...q,
    id: i + 1,
    status,
    movedFrom: null,
    responses: response ? [{ id: 1, department: q.to, text: response }] : [],
  }))
  .reverse();

const store = browserStore<Question[]>("questions", () => samples, samples);

const nextId = (items: { id: number }[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

const ask = ({ from, to, question }: Record<keyof QuestionInput, string>) =>
  store.update((questions) => [
    {
      id: nextId(questions),
      from: from.trim(),
      to: to.trim(),
      question: question.trim(),
      status: "open",
      movedFrom: null,
      responses: [],
    },
    ...questions,
  ]);

function apply(question: Question, change: QuestionChange): Question {
  switch (change.action) {
    case "respond": {
      // The response comes from the department that has the question now.
      const response = { id: nextId(question.responses), department: question.to, text: change.text.trim() };
      return { ...question, responses: [...question.responses, response] };
    }
    case "status":
      return { ...question, status: change.status };
    case "transfer":
      // The new department starts with an open question.
      return { ...question, movedFrom: question.to, to: change.to.trim(), status: "open" };
  }
}

const change = (id: number, c: QuestionChange) =>
  store.update((questions) => questions.map((q) => (q.id === id ? apply(q, c) : q)));

export function useQuestions() {
  const questions = useSyncExternalStore(store.subscribe, store.read, store.readOnServer);
  return { questions, ask, change };
}
