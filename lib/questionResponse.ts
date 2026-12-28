import { listQuestions } from "./questionsDb";

/** Every answer includes the latest questions, so the screen is never out of date. */
export const questionResponse = async (result: "ok" | "missing") =>
  Response.json({ result, questions: await listQuestions() }, { status: result === "ok" ? 200 : 404 });
