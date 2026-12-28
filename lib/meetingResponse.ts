import { listMeetings, type SaveResult } from "./db";

const status = { ok: 200, taken: 409, missing: 404 } satisfies Record<SaveResult, number>;

/** Every answer includes the latest meetings, so the screen is never out of date. */
export const meetingResponse = async (result: SaveResult) =>
  Response.json({ result, meetings: await listMeetings() }, { status: status[result] });

export const invalidResponse = () => Response.json({ result: "failed" }, { status: 400 });
