"use client";

import { useRef, useState, type FormEvent, type RefObject } from "react";
import {
  days, formatHour, hours, NAME_MAX, parseSlot, REQUEST_MAX, slotId, slotStart,
  type Hour, type Meeting, type Meetings, type SlotId,
} from "@/lib/schedule";
import { addDays, formatDate, weekday, weekStart } from "@/lib/dates";
import { useDepartments } from "@/lib/useDepartments";
import { useVenues } from "@/lib/useVenues";
import { Button } from "./Button";
import { DayCard } from "./DayCard";
import { DepartmentField } from "./DepartmentField";
import { Field } from "./Field";
import { FixedField } from "./FixedField";
import { useLanguage } from "./LanguageProvider";
import { RemindButton } from "./RemindButton";
import styles from "./RequestForm.module.css";
import { StatusBadge } from "./StatusBadge";

export type Draft = { slot: SlotId; name: string; meetWith: number | null; request: string; remind: boolean };

type Props = {
  draft: Draft;
  /** The department of the signed-in person. */
  department: number;
  editing: Meeting | null;
  meetings: Meetings;
  now: number;
  /** The dates people can choose. */
  dates: string[];
  busy: boolean;
  /** The question this meeting is about. */
  about: string | null;
  remind: boolean;
  canNotify: boolean;
  nameRef: RefObject<HTMLInputElement | null>;
  onChange: (draft: Draft) => void;
  onRemind: () => void;
  onSave: (urgent: boolean) => void;
  onRemove: () => void;
  onCancel: () => void;
};

export function RequestForm({
  draft, department, editing, meetings, now, dates, busy, about, remind, canNotify, nameRef, onChange, onRemind, onSave, onRemove, onCancel,
}: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const { venues } = useVenues();
  const [checked, setChecked] = useState(false);
  const timeRef = useRef<HTMLSelectElement>(null);
  const meetWithRef = useRef<HTMLSelectElement>(null);
  const requestRef = useRef<HTMLTextAreaElement>(null);

  const { venue, date, hour } = parseSlot(draft.slot);
  const isTaken = (slot: SlotId) => Boolean(meetings[slot]) && meetings[slot]?.id !== editing?.id;

  // A meeting that is already saved can keep its time, even after it has passed.
  const isPassed = (slot: SlotId) => slotStart(slot) <= now && !(editing && meetings[slot]?.id === editing.id);

  const taken = isTaken(draft.slot);
  const passed = isPassed(draft.slot);
  const badTime = taken || passed;
  const setDate = (next: string) => onChange({ ...draft, slot: slotId(venue, next, hour) });

  // Stays in the same week, unless that day has passed.
  function changeDay(index: number) {
    const same = addDays(weekStart(date), index);
    setDate(dates.includes(same) ? same : (dates.find((d) => weekday(d) === index) ?? same));
  }
  const noName = !draft.name.trim();
  const noMeetWith = draft.meetWith === null;
  const noRequest = !draft.request.trim();

  const urgent = editing?.urgent ?? false;

  function submit(event: FormEvent) {
    event.preventDefault();
    trySave(urgent);
  }

  function trySave(asUrgent: boolean) {
    if (busy) return;
    const invalid = badTime || noName || noMeetWith || noRequest;
    setChecked(invalid);
    if (!invalid) return onSave(asUrgent);
    const first = badTime
      ? timeRef
      : noName
        ? nameRef
        : noMeetWith
          ? meetWithRef
          : requestRef;
    first.current?.focus();
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate aria-labelledby="form-title">
      <h2 id="form-title" className={styles.title}>
        {t(editing ? "editMeeting" : "newMeeting")}
      </h2>

      {editing && (
        <p>
          <StatusBadge status={editing.confirmed ? "confirmed" : "waiting"} />
        </p>
      )}

      {about && (
        <p className={styles.about}>
          {t("aboutQuestion")} <bdi>{about}</bdi>
        </p>
      )}

      <div className={styles.row}>
        <Field label={t("venue")}>
          {(control) => (
            <select
              {...control}
              value={venue}
              onChange={(e) => onChange({ ...draft, slot: slotId(e.target.value, date, hour) })}
            >
              {venues?.filter((v) => !v.hidden || v.id === venue).map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name[lang]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={t("day")}>
          {(control) => (
            <select
              {...control}
              value={weekday(date)}
              onChange={(e) => changeDay(Number(e.target.value))}
            >
              {days.map((d, i) => (
                <option key={d.id} value={i}>
                  {d.label[lang]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={t("date")}>
          {(control) => (
            <select {...control} value={date} onChange={(e) => setDate(e.target.value)}>
              {(dates.includes(date) ? dates : [date, ...dates]).map((d) => (
                <option key={d} value={d}>
                  {formatDate(d, lang)}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>

      <DayCard date={date} />

      <div className={styles.timeRow}>
        <Field label={t("time")}>
          {(control) => (
            <select
              {...control}
              ref={timeRef}
              value={hour}
              aria-invalid={badTime}
              aria-describedby={badTime ? "slot-error" : undefined}
              onChange={(e) => onChange({ ...draft, slot: slotId(venue, date, Number(e.target.value) as Hour) })}
            >
              {hours.map((h) => (
                <option key={h} value={h} disabled={isTaken(slotId(venue, date, h)) || isPassed(slotId(venue, date, h))}>
                  {formatHour(h, lang)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <RemindButton on={remind} describedBy={remind ? "remind-hint" : undefined} onToggle={onRemind} />
      </div>
      {remind && (
        <p id="remind-hint" className={styles.note}>
          {t(canNotify ? "reminderHint" : "reminderHintPage")}
        </p>
      )}
      {badTime && (
        <p id="slot-error" role="alert" className={styles.error}>
          {t(taken ? "slotTaken" : "slotPassed")}
        </p>
      )}

      <Field label={t("name")} error={checked && noName ? t("nameMissing") : undefined}>
        {(control) => (
          <input
            {...control}
            ref={nameRef}
            dir="auto"
            autoComplete="off"
            maxLength={NAME_MAX}
            value={draft.name}
            onChange={(e) => onChange({ ...draft, name: e.target.value })}
          />
        )}
      </Field>

      <FixedField label={t("department")} value={nameOf(department, lang)} />

      <DepartmentField
        label={t("meetWith")}
        error={checked && noMeetWith ? t("meetWithMissing") : undefined}
        value={draft.meetWith}
        inputRef={meetWithRef}
        onChange={(meetWith) => onChange({ ...draft, meetWith })}
      />

      <Field label={t("request")} error={checked && noRequest ? t("requestMissing") : undefined}>
        {(control) => (
          <textarea
            {...control}
            ref={requestRef}
            dir={draft.request ? "auto" : undefined}
            maxLength={REQUEST_MAX}
            placeholder={t("requestHint")}
            value={draft.request}
            onChange={(e) => onChange({ ...draft, request: e.target.value })}
          />
        )}
      </Field>

      <p className={styles.note}>{t("privacy")}</p>
      <p className={styles.note}>{t(editing ? "confirmAgainNote" : "confirmNote")}</p>

      <div className={styles.actions}>
        <Button type="submit" disabled={busy}>{t(editing ? "save" : "book")}</Button>
        {!editing && (
          <Button variant="urgent" disabled={busy} onClick={() => trySave(true)}>
            {t("bookUrgent")}
          </Button>
        )}
        {editing && (
          <>
            <Button variant="plain" disabled={busy} onClick={() => trySave(!urgent)}>
              {t(urgent ? "unmarkUrgent" : "markUrgent")}
            </Button>
            <Button variant="plain" onClick={onCancel}>
              {t("cancel")}
            </Button>
            <Button variant="danger" disabled={busy} onClick={onRemove}>
              {t("remove")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
