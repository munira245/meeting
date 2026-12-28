import { invalidResponse } from "@/lib/meetingResponse";
import { readQuestionChange } from "@/lib/questionInput";
import { questionResponse } from "@/lib/questionResponse";
import { changeQuestion } from "@/lib/questionsDb";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const id = Number((await params).id);
  const change = await readQuestionChange(request);
  return change && Number.isSafeInteger(id) ? questionResponse(await changeQuestion(id, change)) : invalidResponse();
}
