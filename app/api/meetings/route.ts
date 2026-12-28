import { addMeeting } from "@/lib/db";
import { readMeetingInput } from "@/lib/meetingInput";
import { invalidResponse, meetingResponse } from "@/lib/meetingResponse";

export const dynamic = "force-dynamic";

export const GET = () => meetingResponse("ok");

export async function POST(request: Request) {
  const input = await readMeetingInput(request);
  return input ? meetingResponse(await addMeeting(input)) : invalidResponse();
}
