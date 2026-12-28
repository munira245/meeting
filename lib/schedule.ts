import { addDays, isRealDate, startOf, today, weekday, weekStart } from "./dates";
import type { Lang, Localized } from "./i18n";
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
type MeetingText = {
  name: string | Localized;
  department: string | Localized;
  /** The department they want to meet. */
  meetWith: string | Localized;
  request: string | Localized;
};
export type Meeting = MeetingText & { id: string; urgent: boolean };
export type MeetingInput = MeetingText & { slot: SlotId; urgent: boolean };
export type Meetings = Partial<Record<SlotId, Meeting>>;

export const slotId = (venue: VenueId, date: string, hour: Hour): SlotId =>
  `${venue}-${date}-${hour}`;

export const NAME_MAX = 60;
export const DEPARTMENT_MAX = 60;
export const REQUEST_MAX = 300;

/** Checks for a known venue and hour, on a real date from Sunday to Thursday. */
export function isSlotId(value: unknown): value is SlotId {
  if (typeof value !== "string") return false;
  const { venue, date, hour } = parseSlot(value as SlotId);
  return (
    isRealDate(date) &&
    weekday(date) < days.length &&
    venues.some((v) => v.id === venue) &&
    hours.some((h) => h === hour) &&
    slotId(venue, date, hour) === value
  );
}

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

export const localize = (value: string | Localized, lang: Lang) =>
  typeof value === "string" ? value : value[lang];

/** Turns a 24-hour time such as "14:38" into the way people read it. */
export function formatClock(time: string, lang: Lang) {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  const clock = `${hour % 12 || 12}:${minutes}`;
  if (lang === "en") return `${clock} ${hour < 12 ? "AM" : "PM"}`;
  return `${toArabicDigits(clock)} ${hour < 12 ? "ص" : "م"}`;
}

export const formatHour = (hour: number, lang: Lang) => formatClock(`${hour}:00`, lang);

/** Gives a slot saved only by weekday, such as "gold-sun-9", its next real date. */
export function datedSlot(weekly: string, now: number): SlotId {
  const [venue, day, hour] = weekly.split("-");
  const index = days.findIndex((d) => d.id === day);
  const slots = bookableDates(now)
    .filter((date) => weekday(date) === index)
    .map((date) => slotId(venue as VenueId, date, Number(hour) as Hour));
  return slots.find((slot) => slotStart(slot) > now) ?? slots[0];
}

// Made-up data only.
export const sampleMeetings: Record<string, MeetingText> = {
  "gold-sun-9": {
    name: { en: "Guest Falcon", ar: "الضيف صقر" },
    department: { en: "Events", ar: "الفعاليات" },
    meetWith: { en: "Marketing", ar: "التسويق" },
    request: { en: "Plan the spring workshop", ar: "التخطيط لورشة الربيع" },
  },
  "diamond-mon-8": {
    name: { en: "Guest Pearl", ar: "الضيفة لؤلؤة" },
    department: { en: "Design", ar: "التصميم" },
    meetWith: { en: "Projects", ar: "المشاريع" },
    request: { en: "Review the first design draft", ar: "مراجعة مسودة التصميم الأولى" },
  },
  "gold-mon-11": {
    name: { en: "Guest Palm", ar: "الضيف نخلة" },
    department: { en: "Facilities", ar: "المرافق" },
    meetWith: { en: "Reception", ar: "الاستقبال" },
    request: { en: "Ask for a larger room", ar: "طلب قاعة أكبر" },
  },
  "silver-tue-10": {
    name: { en: "Guest Breeze", ar: "الضيفة نسمة" },
    department: { en: "Training", ar: "التدريب" },
    meetWith: { en: "Human Resources", ar: "الموارد البشرية" },
    request: { en: "Go over the training plan", ar: "مناقشة خطة التدريب" },
  },
  "diamond-wed-13": {
    name: { en: "Guest Comet", ar: "الضيف مذنّب" },
    department: { en: "Projects", ar: "المشاريع" },
    meetWith: { en: "Technology", ar: "التقنية" },
    request: { en: "Get help with a project", ar: "طلب مساعدة في مشروع" },
  },
  "silver-thu-9": {
    name: { en: "Guest Coral", ar: "الضيفة مرجانة" },
    department: { en: "Planning", ar: "التخطيط" },
    meetWith: { en: "Finance", ar: "المالية" },
    request: { en: "Weekly catch-up", ar: "متابعة أسبوعية" },
  },
};
