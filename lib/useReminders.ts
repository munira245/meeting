"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { nextStart, type Meeting, type Meetings, type SlotId } from "./schedule";

type Reminder = { slot: SlotId; start: number };
type Reminders = Record<string, Reminder>;
export type DueMeeting = { slot: SlotId; meeting: Meeting };

const KEY = "reminders";
const BEFORE_MS = 15 * 60 * 1000;
const CHECK_MS = 5000;
const none: Reminders = {};

// Reminders are personal, so they stay in this browser and not in the shared database.
const noDue: DueMeeting[] = [];
let dueNow = noDue;
const listeners = new Set<() => void>();
let current: Reminders | undefined;

function read(): Reminders {
  if (!current) {
    try {
      current = (JSON.parse(localStorage.getItem(KEY) ?? "null") as Reminders | null) ?? none;
    } catch {
      current = none;
    }
  }
  return current;
}

function write(next: Reminders) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is blocked: reminders last until the page is closed.
  }
  listeners.forEach((l) => l());
}

// Kept outside the screens, so a reminder stays when the person opens the other page.
function setDue(next: DueMeeting[]) {
  dueNow = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    current = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const notificationsAllowed = () =>
  typeof Notification !== "undefined" && Notification.permission === "granted";

/** Finds reminders that are due, and drops the ones that are finished. */
function takeDue(meetings: Meetings, now: number): DueMeeting[] {
  const slots = new Map(
    (Object.entries(meetings) as [SlotId, Meeting][]).map(([slot, m]) => [m.id, slot]),
  );
  const reminders = read();
  const next: Reminders = {};
  const due: DueMeeting[] = [];
  let changed = false;

  for (const [id, saved] of Object.entries(reminders)) {
    const slot = slots.get(id);
    // A meeting that was moved is reminded at its new time.
    const moved = slot !== undefined && slot !== saved.slot;
    const reminder = moved ? { slot, start: nextStart(slot, now) } : saved;
    const meeting = slot && meetings[slot];
    if (now >= reminder.start) {
      changed = true;
    } else if (meeting && reminder.start - now <= BEFORE_MS) {
      changed = true;
      due.push({ slot, meeting });
    } else {
      changed ||= moved;
      next[id] = reminder;
    }
  }
  if (changed) write(next);
  return due;
}

/** Watches the clock, and tells the person when a meeting is about to start. */
export function useDueReminders(meetings: Meetings, describe: (due: DueMeeting) => { title: string; body: string }) {
  const due = useSyncExternalStore(subscribe, () => dueNow, () => noDue);

  const latest = useRef({ meetings, describe });
  useEffect(() => {
    latest.current = { meetings, describe };
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const found = takeDue(latest.current.meetings, Date.now());
      if (!found.length) return;
      setDue([...dueNow, ...found]);
      if (!notificationsAllowed()) return;
      for (const item of found) {
        const { title, body } = latest.current.describe(item);
        try {
          new Notification(title, { body, tag: item.meeting.id });
        } catch {
          // Some phones do not allow this. The message on the page still shows.
        }
      }
    }, CHECK_MS);
    return () => clearInterval(timer);
  }, []);

  return { due, dismiss: (id: string) => setDue(dueNow.filter((d) => d.meeting.id !== id)) };
}

export function useReminders() {
  const reminders = useSyncExternalStore(subscribe, read, () => none);
  const [canNotify, setCanNotify] = useState(notificationsAllowed);

  return {
    canNotify,
    has: (id: string) => id in reminders,
    set: (id: string, slot: SlotId) =>
      write({ ...read(), [id]: { slot, start: nextStart(slot, Date.now()) } }),
    clear: (id: string) => {
      const next = { ...read() };
      delete next[id];
      write(next);
    },
    /** The browser only allows this question right after a click. */
    askPermission: async () => {
      if (typeof Notification === "undefined") return;
      if (Notification.permission === "default") await Notification.requestPermission();
      setCanNotify(notificationsAllowed());
    },
  };
}
