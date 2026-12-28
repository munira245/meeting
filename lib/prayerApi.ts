// Server only: Hijri dates and prayer times for Kuwait, from the Aladhan website.
import { isRealDate } from "./dates";
import type { DayInfo } from "./dayInfo";

const DAY_MS = 24 * 60 * 60 * 1000;
// A little more than the eight weeks people can book.
const MAX_DAYS_AWAY = 70;

/** Accepts only a real YYYY-MM-DD day close to today. */
export function isNearbyDate(value: string | null): value is string {
  if (!value || !isRealDate(value)) return false;
  return Math.abs(Date.parse(value) - Date.now()) <= MAX_DAYS_AWAY * DAY_MS;
}

const clock = (value: unknown) => {
  const time = typeof value === "string" ? value.match(/^\d{2}:\d{2}/)?.[0] : undefined;
  if (!time) throw new Error("Unexpected prayer time");
  return time;
};

export async function fetchDayInfo(date: string): Promise<DayInfo> {
  const [year, month, day] = date.split("-");
  const response = await fetch(
    `https://api.aladhan.com/v1/timingsByCity/${day}-${month}-${year}?city=Kuwait&country=Kuwait&method=9`,
    // The same day is asked for only once a day, however many people look at it.
    { next: { revalidate: DAY_MS / 1000 }, signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) throw new Error(`Prayer times answered ${response.status}`);
  const { data } = await response.json();
  const { hijri } = data.date;
  return {
    hijri: { day: Number(hijri.day), month: { en: hijri.month.en, ar: hijri.month.ar }, year: Number(hijri.year) },
    dhuhr: clock(data.timings.Dhuhr),
    asr: clock(data.timings.Asr),
  };
}
