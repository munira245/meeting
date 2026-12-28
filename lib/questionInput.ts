import { parseText, readBody } from "./parseText";
import { QUESTION_MAX, questionStatuses, sameDepartment, type QuestionChange, type QuestionInput } from "./questions";
import { DEPARTMENT_MAX } from "./schedule";

/** Checks data sent by a browser. Returns null when it is not a valid question. */
export async function readQuestionInput(request: Request): Promise<QuestionInput | null> {
  const body = await readBody(request);
  const from = parseText(body?.from, DEPARTMENT_MAX);
  const to = parseText(body?.to, DEPARTMENT_MAX);
  const question = parseText(body?.question, QUESTION_MAX);
  if (!from || !to || !question || sameDepartment(from, to)) return null;
  return { from, to, question };
}

export async function readQuestionChange(request: Request): Promise<QuestionChange | null> {
  const body = await readBody(request);
  switch (body?.action) {
    case "respond": {
      const text = parseText(body.text, QUESTION_MAX);
      return typeof text === "string" ? { action: "respond", text } : null;
    }
    case "status": {
      const status = questionStatuses.find((s) => s === body.status);
      return status ? { action: "status", status } : null;
    }
    case "transfer": {
      const to = parseText(body.to, DEPARTMENT_MAX);
      return typeof to === "string" ? { action: "transfer", to } : null;
    }
    default:
      return null;
  }
}
