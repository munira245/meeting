"use client";

import { useState, useSyncExternalStore } from "react";

/** "late", "blocked" and "hidden" come from the rules for meetings in Supabase. */
export type SaveResult = "ok" | "taken" | "missing" | "failed" | "late" | "blocked" | "hidden";
const codes: Record<string, SaveResult> = {
  // Something with this name, or at this time, already exists.
  "23505": "taken",
  MT001: "late",
  MT002: "blocked",
  MT003: "hidden",
};

/** Says why Supabase refused. */
export const resultOf = (error: { code?: string }): SaveResult => codes[error.code ?? ""] ?? "failed";

type State<Data> = { data: Data | null; failed: boolean };

/** Shared data from Supabase, loaded again often so other people's changes show up. */
export function remoteStore<Data>(load: () => Promise<Data>, refreshMs: number) {
  const nothing: State<Data> = { data: null, failed: false };
  const listeners = new Set<() => void>();
  let state = nothing;
  let text = "";
  let asked = 0;
  let shown = 0;
  let timer: ReturnType<typeof setInterval> | undefined;

  function show(next: State<Data>) {
    const nextText = JSON.stringify(next);
    if (nextText === text) return;
    text = nextText;
    state = next;
    listeners.forEach((l) => l());
  }

  async function refresh() {
    const turn = ++asked;
    const next = await load().then(
      (data) => ({ data, failed: false }),
      () => ({ data: state.data, failed: true }),
    );
    // Skip an older answer that arrives after a newer one.
    if (turn < shown) return;
    shown = turn;
    show(next);
  }

  const whenVisible = () => {
    if (!document.hidden) void refresh();
  };

  return {
    refresh,
    read: () => state,
    readOnServer: () => nothing,
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) {
        void refresh();
        timer = setInterval(whenVisible, refreshMs);
        document.addEventListener("visibilitychange", whenVisible);
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size) return;
        clearInterval(timer);
        document.removeEventListener("visibilitychange", whenVisible);
      };
    },
  };
}

type Store<Data> = ReturnType<typeof remoteStore<Data>>;

export const useRemote = <Data>(store: Store<Data>) =>
  useSyncExternalStore(store.subscribe, store.read, store.readOnServer);

/** Runs one save at a time, then loads the newest data. */
export function useSaving<Data>(store: Store<Data>) {
  const [busy, setBusy] = useState(false);
  async function save<Answer extends { result: SaveResult }>(action: () => Promise<Answer>) {
    setBusy(true);
    try {
      const answer = await action();
      await store.refresh();
      return answer;
    } catch {
      return { result: "failed" as const };
    } finally {
      setBusy(false);
    }
  }
  return { busy, save };
}
