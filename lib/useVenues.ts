"use client";

import { formatDate } from "./dates";
import type { Lang, Localized } from "./i18n";
import { remoteStore, useRemote } from "./remoteStore";
import { formatHour, parseSlot, type SlotId, type VenueId } from "./schedule";
import { rowsOf, supabase } from "./supabase";

export type Venue = { id: VenueId; name: Localized; hidden: boolean };

const store = remoteStore<Venue[]>(async () => {
  const rows = await rowsOf<{ id: string; name_en: string; name_ar: string; hidden: boolean }>(
    supabase.from("venues").select("id, name_en, name_ar, hidden").order("position"),
  );
  return rows.map((row) => ({ id: row.id, name: { en: row.name_en, ar: row.name_ar }, hidden: row.hidden }));
}, 60_000);

export const refreshVenues = store.refresh;

export function useVenues() {
  const { data, failed } = useRemote(store);
  const nameOf = (id: VenueId, lang: Lang) => data?.find((v) => v.id === id)?.name[lang] ?? "";
  return {
    venues: data,
    failed,
    nameOf,
    /** The venue, date and time in one line. */
    describe: (slot: SlotId, lang: Lang) => {
      const { venue, date, hour } = parseSlot(slot);
      return [nameOf(venue, lang), formatDate(date, lang), formatHour(hour, lang)].join(lang === "ar" ? "، " : ", ");
    },
  };
}
