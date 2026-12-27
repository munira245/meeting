"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MeetingInput, Meetings } from "./schedule";

export type RequestResult = "ok" | "taken" | "missing" | "failed";
type Answer = { result: RequestResult; meetings?: Meetings };

const URL = "/api/meetings";
const REFRESH_MS = 5000;

/** Shared meetings from the server, refreshed often so other people's bookings show up. */
export function useMeetings(initial: Meetings) {
  const [meetings, setMeetings] = useState(initial);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const send = useCallback(async (url: string, method: string, body?: MeetingInput): Promise<Answer> => {
    const turn = ++latest.current;
    try {
      const response = await fetch(url, {
        method,
        cache: "no-store",
        headers: body && { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      const data = (await response.json()) as Answer;
      // Skip an older answer that arrives after a newer request was sent.
      if (data.meetings && turn === latest.current) setMeetings(data.meetings);
      return data;
    } catch {
      return { result: "failed" };
    }
  }, []);

  const saving = useRef(false);
  const change = async (url: string, method: string, body?: MeetingInput) => {
    saving.current = true;
    setBusy(true);
    const answer = await send(url, method, body);
    saving.current = false;
    setBusy(false);
    return answer;
  };

  useEffect(() => {
    const refresh = () => {
      if (!saving.current) void send(URL, "GET");
    };
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [send]);

  return {
    meetings,
    busy,
    add: (m: MeetingInput) => change(URL, "POST", m),
    update: (id: string, m: MeetingInput) => change(`${URL}/${id}`, "PUT", m),
    remove: (id: string) => change(`${URL}/${id}`, "DELETE"),
  };
}
