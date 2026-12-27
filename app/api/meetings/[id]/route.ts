import { removeMeeting, updateMeeting } from "@/lib/db";
import { readMeetingInput } from "@/lib/meetingInput";
import { invalidResponse, meetingResponse } from "@/lib/meetingResponse";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const { id } = await params;
  const input = await readMeetingInput(request);
  return input ? meetingResponse(updateMeeting(id, input)) : invalidResponse();
}

export async function DELETE(_request: Request, { params }: Context) {
  return meetingResponse(removeMeeting((await params).id));
}
