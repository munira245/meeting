"use client";

import { formatHour, localize, parseSlot, type Meetings } from "@/lib/schedule";
import { useDueReminders } from "@/lib/useReminders";
import { useLanguage } from "./LanguageProvider";
import { ReminderAlerts } from "./ReminderAlerts";

/** Goes on every page, so reminders work wherever the person is. */
export function ReminderWatcher({ meetings }: { meetings: Meetings }) {
  const { lang, t } = useLanguage();
  const { due, dismiss } = useDueReminders(meetings, ({ slot, meeting }) => ({
    title: t("reminderTitle"),
    body: `${formatHour(parseSlot(slot).hour, lang)} · ${localize(meeting.request, lang)}`,
  }));
  return <ReminderAlerts due={due} onDismiss={dismiss} />;
}
