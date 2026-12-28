import type { Lang, Localized } from "./i18n";

export const venues = [
  { id: "gold", label: { en: "Gold", ar: "الذهبية" } },
  { id: "diamond", label: { en: "Diamond", ar: "الماسية" } },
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
export type DayId = (typeof days)[number]["id"];
export type Hour = (typeof hours)[number];
export type SlotId = `${VenueId}-${DayId}-${Hour}`;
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

export const slotId = (venue: VenueId, day: DayId, hour: Hour): SlotId =>
  `${venue}-${day}-${hour}`;

export const NAME_MAX = 60;
export const DEPARTMENT_MAX = 60;
export const REQUEST_MAX = 300;

export const isSlotId = (value: unknown): value is SlotId =>
  venues.some((v) => days.some((d) => hours.some((h) => slotId(v.id, d.id, h) === value)));

export function parseSlot(slot: SlotId): { venue: VenueId; day: DayId; hour: Hour } {
  const [venue, day, hour] = slot.split("-");
  return { venue: venue as VenueId, day: day as DayId, hour: Number(hour) as Hour };
}

/** The next time this weekly slot starts, on the clock of the person's device. */
export function nextStart(slot: SlotId, now: number) {
  const { day, hour } = parseSlot(slot);
  const date = new Date(now);
  // `days` starts on Sunday, the same as getDay().
  const daysAhead = (days.findIndex((d) => d.id === day) - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + daysAhead);
  date.setHours(hour, 0, 0, 0);
  if (date.getTime() <= now) date.setDate(date.getDate() + 7);
  return date.getTime();
}

export function firstFreeSlot(meetings: Meetings, venue: VenueId): SlotId {
  for (const day of days)
    for (const hour of hours) {
      const id = slotId(venue, day.id, hour);
      if (!meetings[id]) return id;
    }
  return slotId(venue, days[0].id, hours[0]);
}

export const localize = (value: string | Localized, lang: Lang) =>
  typeof value === "string" ? value : value[lang];

export function formatHour(hour: number, lang: Lang) {
  const h = hour % 12 || 12;
  if (lang === "en") return `${h}:00 ${hour < 12 ? "AM" : "PM"}`;
  const digits = `${h}:00`.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  return `${digits} ${hour < 12 ? "ص" : "م"}`;
}

// Made-up data only.
export const sampleMeetings: Partial<Record<SlotId, MeetingText>> = {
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
