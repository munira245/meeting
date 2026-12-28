"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type RequestResult = "ok" | "taken" | "missing" | "failed";
export type Answer<Key extends string, Data> = { result: RequestResult } & Partial<Record<Key, Data>>;

const REFRESH_MS = 5000;

/** Shared data from the server, refreshed often so other people's changes show up. */
export function useShared<Key extends string, Data>(base: string, key: Key, initial: Data) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const send = useCallback(async (url: string, method: string, body?: unknown): Promise<Answer<Key, Data>> => {
    const turn = ++latest.current;
    try {
      const response = await fetch(url, {
        method,
        cache: "no-store",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const answer = (await response.json()) as Answer<Key, Data>;
      const next = answer[key];
      // Skip an older answer that arrives after a newer request was sent.
      if (next && turn === latest.current) setData(() => next as Data);
      return answer;
    } catch {
      return { result: "failed" } as Answer<Key, Data>;
    }
  }, [key]);

  const saving = useRef(false);
  const change = async (path: string, method: string, body?: unknown) => {
    saving.current = true;
    setBusy(true);
    const answer = await send(base + path, method, body);
    saving.current = false;
    setBusy(false);
    return answer;
  };

  useEffect(() => {
    const refresh = () => {
      if (!saving.current) void send(base, "GET");
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [send, base]);

  return { data, busy, change };
}
