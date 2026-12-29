"use client";

import type { Lang, Localized } from "./i18n";
import { remoteStore, useRemote } from "./remoteStore";
import { rowsOf, supabase } from "./supabase";

export type Department = { id: number; name: Localized };

const store = remoteStore<Department[]>(async () => {
  const rows = await rowsOf<{ id: number; name_en: string; name_ar: string }>(
    supabase.from("departments").select("id, name_en, name_ar").order("id"),
  );
  return rows.map((row) => ({ id: row.id, name: { en: row.name_en, ar: row.name_ar } }));
}, 60_000);

export function useDepartments() {
  const { data, failed } = useRemote(store);
  return {
    departments: data,
    failed,
    nameOf: (id: number, lang: Lang) => data?.find((d) => d.id === id)?.name[lang] ?? "",
  };
}
