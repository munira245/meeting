import type { Lang } from "./i18n";

export const toArabicDigits = (value: string) => value.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

export const formatNumber = (value: number, lang: Lang) =>
  lang === "ar" ? toArabicDigits(String(value)) : String(value);
