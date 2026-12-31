"use client";

import type { Lang, Localized } from "./i18n";
import { remoteStore, useRemote } from "./remoteStore";
import { rowsOf, supabase } from "./supabase";

export type Department = {
  id: number;
  name: Localized;
  hidden: boolean;
  /** The department can't book before this time. */
  blockedUntil: string | null;
};

type Row = { id: number; name_en: string; name_ar: string; hidden: boolean; blocked_until?: string | null };

const store = remoteStore<Department[]>(async () => {
  // The sign-up page needs the names too, but only signed-in people may see blocks.
  const { data } = await supabase.auth.getSession();
  const columns = "id, name_en, name_ar, hidden";
  const rows = await rowsOf<Row>(
    supabase
      .from("departments")
      .select(data.session ? `${columns}, blocked_until` : columns)
      .order("id"),
  );
  return rows.map((row) => ({
    id: row.id,
    name: { en: row.name_en, ar: row.name_ar },
    hidden: row.hidden,
    blockedUntil: row.blocked_until ?? null,
  }));
}, 60_000);

export const refreshDepartments = store.refresh;

export function useDepartments() {
  const { data, failed } = useRemote(store);
  return {
    departments: data,
    failed,
    nameOf: (id: number, lang: Lang) => data?.find((d) => d.id === id)?.name[lang] ?? "",
  };
}
