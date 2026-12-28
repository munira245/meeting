import type { Lang, Localized } from "./i18n";
import { toArabicDigits } from "./numbers";

/** Times are "HH:MM" on a 24-hour clock, in Kuwait. */
export type DayInfo = {
  hijri: { day: number; month: Localized; year: number };
  dhuhr: string;
  asr: string;
};

export const formatHijri = ({ day, month, year }: DayInfo["hijri"], lang: Lang) =>
  lang === "ar" ? toArabicDigits(`${day} ${month.ar} ${year} هـ`) : `${day} ${month.en} ${year} AH`;
