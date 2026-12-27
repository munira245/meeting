"use client";

import {
  days, formatHour, hours, slotId, venues,
  type DayId, type Meetings, type SlotId, type VenueId,
} from "@/lib/schedule";
import { useLanguage } from "./LanguageProvider";
import { SlotButton } from "./SlotButton";
import { TabGroup } from "./TabGroup";
import styles from "./Timetable.module.css";

type Props = {
  meetings: Meetings;
  selected: SlotId;
  venue: VenueId;
  activeDay: DayId;
  onVenueChange: (venue: VenueId) => void;
  onDayChange: (day: DayId) => void;
  hasReminder: (id: string) => boolean;
  onSelect: (slot: SlotId) => void;
};

export function Timetable({
  meetings, selected, venue, activeDay, onVenueChange, onDayChange, hasReminder, onSelect,
}: Props) {
  const { lang, t } = useLanguage();
  // On small screens only the active day's column is shown.
  const column = (day: DayId) => (day === activeDay ? undefined : styles.otherDay);

  const venueName = venues.find((v) => v.id === venue)?.label[lang];

  return (
    <section>
      <TabGroup label={t("venue")} options={venues} active={venue} onChange={onVenueChange} showLabel />
      <div className={styles.dayTabs}>
        <TabGroup label={t("day")} options={days} active={activeDay} onChange={onDayChange} />
      </div>
      <table className={styles.table}>
        <caption className={styles.caption}>{`${t("timetable")}: ${venueName}`}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.time}>
              {t("time")}
            </th>
            {days.map((d) => (
              <th key={d.id} scope="col" className={column(d.id)}>
                {d.label[lang]}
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
              {days.map((d) => {
                const id = slotId(venue, d.id, hour);
                const meeting = meetings[id];
                return (
                  <td key={id} className={column(d.id)}>
                    <SlotButton
                      when={`${venueName}, ${d.label[lang]} ${formatHour(hour, lang)}`}
                      meeting={meeting}
                      reminder={Boolean(meeting && hasReminder(meeting.id))}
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
