"use client";

import { describeSlot, type Meeting, type SlotId } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import styles from "./WaitingMeeting.module.css";

type Props = { slot: SlotId; meeting: Meeting; busy: boolean; onConfirm: () => void };

export function WaitingMeeting({ slot, meeting, busy, onConfirm }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  const when = describeSlot(slot, lang);
  return (
    <>
      {meeting.urgent && <span className={styles.urgent}>{t("urgent")}</span>}
      <h3 className={styles.when}>{when}</h3>
      <p>
        <bdi>{meeting.name}</bdi>
      </p>
      <p>
        {t("from")} <bdi>{nameOf(meeting.department, lang)}</bdi>
      </p>
      <p>
        {t("with")} <bdi>{nameOf(meeting.meetWith, lang)}</bdi>
      </p>
      <p>
        <bdi>{meeting.request}</bdi>
      </p>
      <Button disabled={busy} aria-label={`${t("confirm")}: ${when}`} onClick={onConfirm}>
        {t("confirm")}
      </Button>
    </>
  );
}
