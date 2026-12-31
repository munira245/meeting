import type { SlotId } from "./schedule";

export type QuestionStatus = "open" | "meeting" | "done";

/** Departments are saved by their id. */
export type QuestionResponse = { id: number; department: number; text: string; sentAt: string | null };
export type QuestionInput = { from: number; to: number; question: string };
export type Question = QuestionInput & {
  id: number;
  status: QuestionStatus;
  /** When the department that has it now received it. */
  sentAt: string | null;
  /** The department that had the question before it was transferred. */
  movedFrom: number | null;
  responses: QuestionResponse[];
  /** The time of the meeting booked about this question. */
  meeting: { slot: SlotId; confirmed: boolean } | null;
};

export type QuestionChange =
  | { action: "respond"; text: string }
  | { action: "status"; status: QuestionStatus }
  | { action: "transfer"; to: number };

export const QUESTION_MAX = 500;

export type QuestionFilter = { words: string; department: number | null; status: QuestionStatus | null; mine: boolean };
export const noFilter: QuestionFilter = { words: "", department: null, status: null, mine: false };

/** Makes different ways of writing the same Arabic or English word equal. */
const plain = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();

export function filterQuestions(questions: Question[], filter: QuestionFilter, own: number) {
  const words = plain(filter.words).split(/\s+/).filter(Boolean);
  return questions.filter((q) => {
    if (filter.mine && q.from !== own && q.to !== own) return false;
    if (filter.department !== null && q.from !== filter.department && q.to !== filter.department) return false;
    if (filter.status && q.status !== filter.status) return false;
    const content = plain([q.question, ...q.responses.map((r) => r.text)].join(" "));
    return words.every((word) => content.includes(word));
  });
}
