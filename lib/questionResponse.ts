import { listQuestions } from "./questionsDb";

/** Every answer includes the latest questions, so the screen is never out of date. */
export const questionResponse = (result: "ok" | "missing") =>
  Response.json({ result, questions: listQuestions() }, { status: result === "ok" ? 200 : 404 });
