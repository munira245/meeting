import type { SlotId } from "./schedule";

export type QuestionStatus = "open" | "meeting" | "done";

/** Departments are saved by their id. */
export type QuestionResponse = { id: number; department: number; text: string };
export type QuestionInput = { from: number; to: number; question: string };
export type Question = QuestionInput & {
  id: number;
  status: QuestionStatus;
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
