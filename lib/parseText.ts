import type { Localized } from "./i18n";

/** Checks text sent by a browser: plain, or in both languages. Returns null when it is empty or too long. */
export function parseText(value: unknown, max: number): string | Localized | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed && trimmed.length <= max ? trimmed : null;
  }
  const { en, ar } = (value ?? {}) as { en?: unknown; ar?: unknown };
  if (typeof en !== "string" || typeof ar !== "string") return null;
  const parsed = { en: en.trim(), ar: ar.trim() };
  return [parsed.en, parsed.ar].every((s) => s && s.length <= max) ? parsed : null;
}

export const readBody = async (request: Request) =>
  (await request.json().catch(() => null)) as Record<string, unknown> | null;
