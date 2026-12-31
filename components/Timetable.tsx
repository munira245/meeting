"use client";

import {
  days, formatHour, hours, slotId, slotStart,
  type Meetings, type SlotId, type VenueId,
} from "@/lib/schedule";
import { addDays, formatDate, weekStart } from "@/lib/dates";
import type { Venue } from "@/lib/useVenues";
import { useLanguage } from "./LanguageProvider";
import { SlotButton } from "./SlotButton";
import { TabGroup } from "./TabGroup";
import { WeekNav } from "./WeekNav";
import styles from "./Timetable.module.css";

type Props = {
  /** The venues to choose from. */
  venues: Venue[];
  meetings: Meetings;
  selected: SlotId;
  venue: VenueId;
  activeDate: string;
  now: number;
  firstWeek: string;
  lastWeek: string;
  onVenueChange: (venue: VenueId) => void;
  onDateChange: (date: string) => void;
  hasReminder: (id: string) => boolean;
  onSelect: (slot: SlotId) => void;
};

export function Timetable({
  venues, meetings, selected, venue, activeDate, now, firstWeek, lastWeek, onVenueChange, onDateChange, hasReminder, onSelect,
}: Props) {
  const { lang, t } = useLanguage();
  // On small screens only the active day's column is shown.
  const column = (date: string) => (date === activeDate ? undefined : styles.otherDay);

  const week = weekStart(activeDate);
  const dates = days.map((d, i) => {
    const id = addDays(week, i);
    const name = (l: "en" | "ar") => `${d.label[l]} ${formatDate(id, l, false)}`;
    return { id, day: d.label[lang], label: { en: name("en"), ar: name("ar") } };
  });

  const venueName = venues.find((v) => v.id === venue)?.name[lang];

  return (
    <section>
      <TabGroup label={t("venue")} options={venues.map((v) => ({ id: v.id, label: v.name }))} active={venue} onChange={onVenueChange} showLabel />
      <WeekNav
        week={week}
        first={firstWeek}
        last={lastWeek}
        onMove={(weeks) => onDateChange(addDays(activeDate, weeks * 7))}
      />
      <div className={styles.dayTabs}>
        <TabGroup label={t("day")} options={dates} active={activeDate} onChange={onDateChange} />
      </div>
      <table className={styles.table}>
        <caption className={styles.caption}>{`${t("timetable")}: ${venueName}`}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.time}>
              {t("time")}
            </th>
            {dates.map((d) => (
              <th key={d.id} scope="col" className={column(d.id)}>
                {d.day}
                <span className={styles.date}>{formatDate(d.id, lang, false)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hours.map((hour) => (
            <tr key={hour}>
              <th scope="row" className={styles.time}>
                {formatHour(hour, lang)}
              </th>
              {dates.map((d) => {
                const id = slotId(venue, d.id, hour);
                const meeting = meetings[id];
                return (
                  <td key={id} className={column(d.id)}>
                    <SlotButton
                      when={`${venueName}, ${d.label[lang]} ${formatHour(hour, lang)}`}
                      meeting={meeting}
                      reminder={Boolean(meeting && hasReminder(meeting.id))}
                      passed={slotStart(id) <= now}
                      selected={selected === id}
                      onSelect={() => onSelect(id)}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
