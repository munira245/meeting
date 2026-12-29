"use client";

import { useRef, useState } from "react";
import type { TextKey } from "@/lib/i18n";
import {
  bookableDates, firstFreeSlot, REQUEST_MAX, parseSlot, slotId, venues,
  type Meeting, type MeetingInput, type Meetings, type SlotId, type VenueId,
} from "@/lib/schedule";
import { today, weekStart } from "@/lib/dates";
import type { Question } from "@/lib/questions";
import type { SaveResult } from "@/lib/remoteStore";
import { useDepartments } from "@/lib/useDepartments";
import { useMeetings } from "@/lib/useMeetings";
import { useNow } from "@/lib/useNow";
import { useQuestions } from "@/lib/useQuestions";
import { useReminders } from "@/lib/useReminders";
import { LoadStatus } from "./LoadStatus";
import { PageHeader } from "./PageHeader";
import { ReminderWatcher } from "./ReminderWatcher";
import { RequestForm, type Draft } from "./RequestForm";
import { StatusMessage } from "./StatusMessage";
import { Terms } from "./Terms";
import { Timetable } from "./Timetable";
import styles from "./ScheduleScreen.module.css";

type Notice = { message: TextKey; undo?: { id: string; slot: SlotId; remind: boolean } };

const problems = {
  taken: "slotTaken",
  missing: "meetingGone",
  failed: "saveFailed",
} satisfies Record<Exclude<SaveResult, "ok">, TextKey>;

// A meeting about a question starts with what the question already says.
const newDraft = (slot: SlotId, about?: Question): Draft => ({
  slot,
  name: "",
  department: about?.from ?? null,
  meetWith: about?.to ?? null,
  request: about?.question.slice(0, REQUEST_MAX) ?? "",
  remind: false,
});

const noMeetings: Meetings = {};

type Props = { initialNow: number; questionId: number | null };

export function ScheduleScreen({ initialNow, questionId }: Props) {
  const now = useNow(initialNow);
  const dates = bookableDates(now);
  const { meetings: loaded, failed, busy, add, update, cancel, restore } = useMeetings();
  const meetings = loaded ?? noMeetings;
  const { questions, failed: questionsFailed } = useQuestions();
  const departments = useDepartments();
  const ready = loaded !== null && questions !== null && departments.departments !== null;
  const loadFailed = failed || questionsFailed || departments.failed;
  const reminders = useReminders();
  // null means "nothing picked yet": the form then offers the first free time.
  const [picked, setPicked] = useState<Draft | null>(null);
  const [editing, setEditing] = useState<Meeting | null>(null);
  const [venue, setVenue] = useState<VenueId>(venues[0].id);
  // The date on screen in the timetable. null means it follows the form.
  const [viewed, setViewed] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [formVersion, setFormVersion] = useState(0);
  const [linkUsed, setLinkUsed] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const linked = linkUsed ? undefined : questions?.find((q) => q.id === questionId);
  const about = editing ? questions?.find((q) => q.id === editing.questionId) : linked;

  const draft = picked ?? newDraft(firstFreeSlot(meetings, venue, now), linked);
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
        name: meeting.name,
        department: meeting.department,
        meetWith: meeting.meetWith,
        request: meeting.request,
        remind: false,
      });
      setEditing(meeting);
    } else {
      // Keep what was typed, unless it belongs to an existing meeting.
      changeDraft(editing ? newDraft(slot, linked) : { ...draft, slot });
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
  function showProblem(result: Exclude<SaveResult, "ok">) {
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
    const { slot, name, department, meetWith, request } = draft;
    if (department === null || meetWith === null) return;
    const questionId = about?.id ?? null;
    const input: MeetingInput = { slot, name, department, meetWith, request, urgent, questionId };
    const answer = await (editing ? update(editing.id, input) : add(input));
    if (answer.result !== "ok") return showProblem(answer.result);
    if (answer.id && remind) reminders.set(answer.id, slot);
    if (!editing) setLinkUsed(true);
    resetForm({ message: editing ? "savedDone" : urgent ? "urgentDone" : "bookedDone" });
  }

  async function removeEditing() {
    if (!editing) return;
    const slot = slotOf(editing.id);
    const { id } = editing;
    const { result } = await cancel(id);
    if (result !== "ok") return showProblem(result);
    reminders.clear(id);
    resetForm({ message: "removedDone", undo: slot && { id, slot, remind } });
  }

  async function undo() {
    if (!notice?.undo) return;
    const { id, slot, remind } = notice.undo;
    const { result } = await restore(id);
    if (result === "ok") {
      if (remind) reminders.set(id, slot);
      setNotice(null);
    } else setNotice({ message: result === "taken" ? "undoTaken" : "saveFailed" });
  }

  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings} />
      <PageHeader title="title" intro="intro" />
      {(!ready || loadFailed) && <LoadStatus failed={loadFailed} />}
      {ready && (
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
              about={about?.question ?? null}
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
      )}
      <Terms />
    </main>
  );
}
