"use client";

import { deletePhotoFile } from "./photo";
import { remoteStore, useRemote, useSaving, type SaveResult } from "./remoteStore";
import { rowsOf, supabase } from "./supabase";

export type Person = {
  id: string;
  name: string;
  email: string;
  department: number;
  signedIn: boolean;
  signedUpAt: string;
  lastSignInAt: string | null;
  photoAt: string | null;
};

type Row = {
  id: string;
  name: string;
  email: string;
  department_id: number;
  signed_in: boolean;
  signed_up_at: string;
  last_sign_in_at: string | null;
  photo_at: string | null;
};

const store = remoteStore<Person[]>(async () => {
  const rows = await rowsOf<Row>(supabase.rpc("list_accounts"));
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    department: row.department_id,
    signedIn: row.signed_in,
    signedUpAt: row.signed_up_at,
    lastSignInAt: row.last_sign_in_at,
    photoAt: row.photo_at,
  }));
}, 5000);

/** Everyone with an account. Supabase only answers the manager. */
export function useAccounts() {
  const { data, failed } = useRemote(store);
  const { busy, save } = useSaving(store);
  return {
    people: data,
    failed,
    busy,
    remove: (id: string) =>
      save<{ result: SaveResult }>(async () => {
        if (!(await deletePhotoFile(id))) return { result: "failed" };
        const { data: found, error } = await supabase.rpc("delete_account", { account_id: id });
        return { result: error ? "failed" : found ? "ok" : "missing" };
      }),
  };
}
