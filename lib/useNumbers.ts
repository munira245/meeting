"use client";

import { remoteStore, useRemote } from "./remoteStore";
import { supabase } from "./supabase";

export type Numbers = {
  waiting: number;
  confirmed: number;
  cancelled: number;
  refused: number;
  /** Meetings that were not cancelled, by the id of the department or venue. */
  departments: Record<string, number>;
  venues: Record<string, number>;
};

const store = remoteStore<Numbers>(async () => {
  const { data, error } = await supabase.rpc("meeting_numbers");
  if (error) throw error;
  return data as Numbers;
}, 15_000);

/** Supabase only answers the manager. */
export const useNumbers = () => useRemote(store);
