import { addDays, formatDate, inKuwait, startOf, today, weekday, weekStart } from "./dates";
import type { Lang } from "./i18n";
import { toArabicDigits } from "./numbers";

export const venues = [
  { id: "diamond", label: { en: "Diamond", ar: "الماسية" } },
  { id: "gold", label: { en: "Gold", ar: "الذهبية" } },
  { id: "silver", label: { en: "Silver", ar: "الفضية" } },
] as const;

export const days = [
  { id: "sun", label: { en: "Sunday", ar: "الأحد" } },
  { id: "mon", label: { en: "Monday", ar: "الاثنين" } },
  { id: "tue", label: { en: "Tuesday", ar: "الثلاثاء" } },
  { id: "wed", label: { en: "Wednesday", ar: "الأربعاء" } },
  { id: "thu", label: { en: "Thursday", ar: "الخميس" } },
] as const;

export const hours = [8, 9, 10, 11, 12, 13, 14] as const;

export type VenueId = (typeof venues)[number]["id"];
export type Hour = (typeof hours)[number];
export type SlotId = `${VenueId}-${string}-${Hour}`;
/** Departments are saved by their id. */
type MeetingDetails = {
  name: string;
  department: number;
  /** The department they want to meet. */
  meetWith: number;
  request: string;
  urgent: boolean;
  /** The department question this meeting is about, if there is one. */
  questionId: number | null;
};
export type Meeting = MeetingDetails & {
  id: string;
  /** The manager has confirmed it. A changed meeting waits again. */
  confirmed: boolean;
};
export type MeetingInput = MeetingDetails & { slot: SlotId };
export type Meetings = Partial<Record<SlotId, Meeting>>;

export const slotId = (venue: VenueId, date: string, hour: Hour): SlotId =>
  `${venue}-${date}-${hour}`;

export const NAME_MAX = 60;
export const REQUEST_MAX = 300;

export function parseSlot(slot: SlotId): { venue: VenueId; date: string; hour: Hour } {
  const parts = slot.split("-");
  return { venue: parts[0] as VenueId, date: parts.slice(1, 4).join("-"), hour: Number(parts[4]) as Hour };
}

export const slotStart = (slot: SlotId) => {
  const { date, hour } = parseSlot(slot);
  return startOf(date, hour);
};

const WEEKS_AHEAD = 8;

/** The working days people can choose, from today on. */
export function bookableDates(now: number) {
  const first = weekStart(today(now));
  return Array.from({ length: WEEKS_AHEAD * 7 }, (_, i) => addDays(first, i)).filter(
    (date) => weekday(date) < days.length && startOf(date, hours[hours.length - 1]) > now,
  );
}

export function firstFreeSlot(meetings: Meetings, venue: VenueId, now: number): SlotId {
  const dates = bookableDates(now);
  for (const date of dates)
    for (const hour of hours) {
      const id = slotId(venue, date, hour);
      if (!meetings[id] && slotStart(id) > now) return id;
    }
  return slotId(venue, dates[0], hours[0]);
}

/** Turns a 24-hour time such as "14:38" into the way people read it. */
export function formatClock(time: string, lang: Lang) {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  const clock = `${hour % 12 || 12}:${minutes}`;
  if (lang === "en") return `${clock} ${hour < 12 ? "AM" : "PM"}`;
  return `${toArabicDigits(clock)} ${hour < 12 ? "ص" : "م"}`;
}

export const formatHour = (hour: number, lang: Lang) => formatClock(`${hour}:00`, lang);

export function formatMoment(moment: string, lang: Lang) {
  const { date, time } = inKuwait(moment);
  return [formatDate(date, lang), formatClock(time, lang)].join(lang === "ar" ? "، " : ", ");
}

/** The venue, date and time in one line. */
export function describeSlot(slot: SlotId, lang: Lang) {
  const { venue, date, hour } = parseSlot(slot);
  const place = venues.find((v) => v.id === venue)?.label[lang];
  return [place, formatDate(date, lang), formatHour(hour, lang)].join(lang === "ar" ? "، " : ", ");
}
