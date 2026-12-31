"use client";

import { useState } from "react";
import type { Localized } from "./i18n";
import { resultOf } from "./remoteStore";
import { supabase } from "./supabase";
import { refreshDepartments } from "./useDepartments";
import { refreshVenues } from "./useVenues";

export type NamesKind = "departments" | "venues";
export type NameResult = "ok" | "taken" | "lastOne" | "failed";

const toRow = (name: Localized) => ({ name_en: name.en.trim(), name_ar: name.ar.trim() });

/** Changes the names people choose from. Supabase only lets the manager do this. */
export function useManagedNames(kind: NamesKind) {
  const [busy, setBusy] = useState(false);
  const table = () => supabase.from(kind);

  async function save(query: PromiseLike<{ data?: unknown; error: { code?: string } | null }>): Promise<NameResult> {
    setBusy(true);
    try {
      const { data, error } = await query;
      await (kind === "venues" ? refreshVenues() : refreshDepartments());
      if (error) return error.code === "MT004" ? "lastOne" : resultOf(error) === "taken" ? "taken" : "failed";
      return data === false || (Array.isArray(data) && !data.length) ? "failed" : "ok";
    } catch {
      return "failed";
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    add: (name: Localized) => save(table().insert(toRow(name))),
    rename: (id: number | string, name: Localized) => save(table().update(toRow(name)).eq("id", id).select("id")),
    setHidden: (id: number | string, hidden: boolean) => save(table().update({ hidden }).eq("id", id).select("id")),
    /** Lets a blocked department book again. */
    endBlock: (department: number) => save(supabase.rpc("end_block", { department })),
  };
}
