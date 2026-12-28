"use client";

import { useRef, useState } from "react";
import type { Localized, TextKey } from "@/lib/i18n";
import {
  bookableDates, firstFreeSlot, localize, parseSlot, slotId, venues,
  type Meeting, type MeetingInput, type Meetings, type SlotId, type VenueId,
} from "@/lib/schedule";
import { today, weekStart } from "@/lib/dates";
import { useMeetings } from "@/lib/useMeetings";
import { useNow } from "@/lib/useNow";
import { useReminders } from "@/lib/useReminders";
import type { RequestResult } from "@/lib/useShared";
import { useLanguage } from "./LanguageProvider";
import { PageHeader } from "./PageHeader";
import { ReminderWatcher } from "./ReminderWatcher";
import { RequestForm, type Draft } from "./RequestForm";
import { StatusMessage } from "./StatusMessage";
import { Terms } from "./Terms";
import { Timetable } from "./Timetable";
import styles from "./ScheduleScreen.module.css";

type Notice = { message: TextKey; undo?: MeetingInput; remind?: boolean };

const problems = {
  taken: "slotTaken",
  missing: "meetingGone",
  failed: "saveFailed",
} satisfies Record<Exclude<RequestResult, "ok">, TextKey>;

const emptyDraft = (slot: SlotId): Draft => ({ slot, name: "", department: "", meetWith: "", request: "", remind: false });

export function ScheduleScreen({ initialMeetings, initialNow }: { initialMeetings: Meetings; initialNow: number }) {
  const { lang } = useLanguage();
  const now = useNow(initialNow);
  const dates = bookableDates(now);
  const { meetings, busy, add, update, remove } = useMeetings(initialMeetings);
  const reminders = useReminders();
  // null means "nothing picked yet": the form then offers the first free time.
  const [picked, setPicked] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<Meeting | null>(null);
  const [venue, setVenue] = useState<VenueId>(venues[0].id);
  // The date on screen in the timetable. null means it follows the form.
  const [viewed, setViewed] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);

  const draft = picked ?? emptyDraft(firstFreeSlot(meetings, venue, now));
  const activeDate = viewed ?? parseSlot(draft.slot).date;

  function changeDraft(next: Draft) {
    if (next.slot !== draft.slot) {
      const slot = parseSlot(next.slot);
      setVenue(slot.venue);
      setViewed(slot.date);
    }
    setPicked(next);
    setNotice(null);
  }

  function changeVenue(next: VenueId) {
    setVenue(next);
    setNotice(null);
    // A new booking follows the venue on screen; an edited meeting stays where it is.
    if (!editing && picked) {
      const { date, hour } = parseSlot(picked.slot);
      const same = slotId(next, date, hour);
      setPicked({ ...picked, slot: meetings[same] ? firstFreeSlot(meetings, next, now) : same });
    }
  }

  function selectSlot(slot: SlotId) {
    const meeting = meetings[slot];
    if (meeting) {
      changeDraft({
        slot,
        name: localize(meeting.name, lang),
        department: localize(meeting.department, lang),
        meetWith: localize(meeting.meetWith, lang),
        request: localize(meeting.request, lang),
        remind: false,
      });
      setEditing(meeting);
    } else {
      // Keep what was typed, unless it belongs to an existing meeting.
      changeDraft(editing ? emptyDraft(slot) : { ...draft, slot });
      setEditing(null);
    }
    nameRef.current?.focus();
  }

  function resetForm(message?: Notice) {
    setViewed(activeDate);
    setPicked(null);
    setEditing(null);
    setFormVersion((v) => v + 1);
    setNotice(message ?? null);
  }

  // The typed text stays in the form, so the person can choose another time.
  function showProblem(result: Exclude<RequestResult, "ok">) {
    if (result === "missing") setEditing(null);
    setNotice({ message: problems[result] });
  }

  // A saved meeting changes at once; a new one gets its reminder when it is booked.
  const remind = editing ? reminders.has(editing.id) : draft.remind;

  function toggleRemind() {
    if (!editing) changeDraft({ ...draft, remind: !remind });
    else if (remind) reminders.clear(editing.id);
    else {
      const slot = slotOf(editing.id);
      if (slot) reminders.set(editing.id, slot);
    }
    if (!remind) void reminders.askPermission();
  }

  const slotOf = (id: string) =>
    (Object.keys(meetings) as SlotId[]).find((s) => meetings[s]?.id === id);

  async function save(urgent: boolean) {
    // Text that was not changed keeps both of its translations.
    const merge = (value: string, old?: string | Localized) =>
      old && localize(old, lang) === value ? old : value.trim();
    const input: MeetingInput = {
      slot: draft.slot,
      name: merge(draft.name, editing?.name),
      department: merge(draft.department, editing?.department),
      meetWith: merge(draft.meetWith, editing?.meetWith),
      request: merge(draft.request, editing?.request),
      urgent,
    };
    const answer = await (editing ? update(editing.id, input) : add(input));
    if (answer.result !== "ok") return showProblem(answer.result);
    const saved = answer.meetings?.[input.slot];
    if (saved && remind) reminders.set(saved.id, input.slot);
    resetForm({ message: editing ? "savedDone" : urgent ? "urgentDone" : "bookedDone" });
  }

  async function removeEditing() {
    if (!editing) return;
    const slot = slotOf(editing.id);
    const { name, department, meetWith, request, urgent } = editing;
    const { result } = await remove(editing.id);
    if (result !== "ok") return showProblem(result);
    reminders.clear(editing.id);
    resetForm({ message: "removedDone", undo: slot && { slot, name, department, meetWith, request, urgent }, remind });
  }

  async function undo() {
    if (!notice?.undo) return;
    const { result, meetings: latest } = await add(notice.undo);
    if (result === "ok") {
      const restored = latest?.[notice.undo.slot];
      if (restored && notice.remind) reminders.set(restored.id, notice.undo.slot);
      setNotice(null);
    } else setNotice({ message: result === "taken" ? "undoTaken" : "saveFailed" });
  }

  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings} />
      <PageHeader title="title" intro="intro" />
      <div className={styles.content}>
        <Timetable
          meetings={meetings}
          selected={draft.slot}
          venue={venue}
          activeDate={activeDate}
          now={now}
          firstWeek={weekStart(today(now))}
          lastWeek={weekStart(dates[dates.length - 1])}
          onVenueChange={changeVenue}
          onDateChange={setViewed}
          hasReminder={reminders.has}
          onSelect={selectSlot}
        />
        <aside className={styles.side}>
          <StatusMessage message={notice?.message ?? null} busy={busy} onUndo={notice?.undo && undo} />
          <RequestForm
            key={formVersion}
            draft={draft}
            editing={editing}
            meetings={meetings}
            now={now}
            dates={dates}
            busy={busy}
            remind={remind}
            canNotify={reminders.canNotify}
            nameRef={nameRef}
            onChange={changeDraft}
            onRemind={toggleRemind}
            onSave={save}
            onRemove={removeEditing}
            onCancel={() => resetForm()}
          />
        </aside>
      </div>
      <Terms />
    </main>
  );
}
