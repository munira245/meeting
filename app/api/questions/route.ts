import { invalidResponse } from "@/lib/meetingResponse";
import { readQuestionInput } from "@/lib/questionInput";
import { questionResponse } from "@/lib/questionResponse";
import { addQuestion } from "@/lib/questionsDb";

export const dynamic = "force-dynamic";

export const GET = () => questionResponse("ok");

export async function POST(request: Request) {
  const input = await readQuestionInput(request);
  return input ? questionResponse(await addQuestion(input)) : invalidResponse();
}
