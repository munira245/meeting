import type { Localized } from "./i18n";
import { DEPARTMENT_MAX, isSlotId, NAME_MAX, REQUEST_MAX, type MeetingInput } from "./schedule";

function parseText(value: unknown, max: number): string | Localized | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed && trimmed.length <= max ? trimmed : null;
  }
  const { en, ar } = (value ?? {}) as { en?: unknown; ar?: unknown };
  if (typeof en !== "string" || typeof ar !== "string") return null;
  const parsed = { en: en.trim(), ar: ar.trim() };
  return [parsed.en, parsed.ar].every((s) => s && s.length <= max) ? parsed : null;
}

/** Checks data sent by a browser. Returns null when it is not a valid meeting. */
export async function readMeetingInput(request: Request): Promise<MeetingInput | null> {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const name = parseText(body?.name, NAME_MAX);
  const department = parseText(body?.department, DEPARTMENT_MAX);
  const meetWith = parseText(body?.meetWith, DEPARTMENT_MAX);
  const text = parseText(body?.request, REQUEST_MAX);
  if (!body || !isSlotId(body.slot) || !name || !department || !meetWith || !text) return null;
  return { slot: body.slot, name, department, meetWith, request: text, urgent: body.urgent === true };
}
