// Dates are written as YYYY-MM-DD. The venues are in Kuwait, so "today" is always Kuwait's.
import type { Lang, Localized } from "./i18n";
import { toArabicDigits } from "./numbers";

const DAY_MS = 24 * 60 * 60 * 1000;
const KUWAIT_MS = 3 * 60 * 60 * 1000;

const months: Localized[] = [
  { en: "January", ar: "يناير" },
  { en: "February", ar: "فبراير" },
  { en: "March", ar: "مارس" },
  { en: "April", ar: "أبريل" },
  { en: "May", ar: "مايو" },
  { en: "June", ar: "يونيو" },
  { en: "July", ar: "يوليو" },
  { en: "August", ar: "أغسطس" },
  { en: "September", ar: "سبتمبر" },
  { en: "October", ar: "أكتوبر" },
  { en: "November", ar: "نوفمبر" },
  { en: "December", ar: "ديسمبر" },
];

const toKey = (time: number) => new Date(time).toISOString().slice(0, 10);
const toTime = (date: string) => Date.parse(`${date}T00:00:00Z`);

export const today = (now: number) => toKey(now + KUWAIT_MS);
export const addDays = (date: string, count: number) => toKey(toTime(date) + count * DAY_MS);
/** 0 is Sunday. */
export const weekday = (date: string) => new Date(toTime(date)).getUTCDay();
/** When this hour of this date starts in Kuwait. */
export const startOf = (date: string, hour: number) => toTime(date) + hour * 60 * 60 * 1000 - KUWAIT_MS;

export const isRealDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toTime(value)) && toKey(toTime(value)) === value;

/** The Sunday of the working week. Friday and Saturday belong to the week that comes next. */
export function weekStart(date: string) {
  const day = weekday(date);
  return addDays(date, day < 5 ? -day : 7 - day);
}

/** The date and the time (such as "14:38") in Kuwait. */
export function inKuwait(moment: string) {
  const text = new Date(Date.parse(moment) + KUWAIT_MS).toISOString();
  return { date: text.slice(0, 10), time: text.slice(11, 16) };
}

export function formatDate(date: string, lang: Lang, withYear = true) {
  const [year, month, day] = date.split("-").map(Number);
  const text = `${day} ${months[month - 1][lang]}${withYear ? ` ${year}` : ""}`;
  return lang === "ar" ? toArabicDigits(text) : text;
}
