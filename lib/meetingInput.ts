import { parseText, readBody } from "./parseText";
import { DEPARTMENT_MAX, isSlotId, NAME_MAX, REQUEST_MAX, type MeetingInput } from "./schedule";

/** Checks data sent by a browser. Returns null when it is not a valid meeting. */
export async function readMeetingInput(request: Request): Promise<MeetingInput | null> {
  const body = await readBody(request);
  const name = parseText(body?.name, NAME_MAX);
  const department = parseText(body?.department, DEPARTMENT_MAX);
  const meetWith = parseText(body?.meetWith, DEPARTMENT_MAX);
  const text = parseText(body?.request, REQUEST_MAX);
  if (!body || !isSlotId(body.slot) || !name || !department || !meetWith || !text) return null;
  return { slot: body.slot, name, department, meetWith, request: text, urgent: body.urgent === true };
}
