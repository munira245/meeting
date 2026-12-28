"use client";

import { useEffect, useState } from "react";
import type { DayInfo } from "./dayInfo";

/** The Hijri date and prayer times of a date. */
export function useDayInfo(date: string) {
  const [answer, setAnswer] = useState<{ date: string; info: DayInfo | null } | null>(null);

  useEffect(() => {
    const stop = new AbortController();
    fetch(`/api/day?date=${date}`, { signal: stop.signal })
      .then((response) => (response.ok ? (response.json() as Promise<DayInfo>) : null))
      .catch(() => null)
      .then((info) => {
        if (!stop.signal.aborted) setAnswer({ date, info });
      });
    return () => stop.abort();
  }, [date]);

  // An answer for another day is never shown under this one.
  const current = answer?.date === date ? answer : null;
  return { info: current?.info ?? null, failed: current !== null && current.info === null };
}
