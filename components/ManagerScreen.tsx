"use client";

import { useMeetings } from "@/lib/useMeetings";
import { useAccount } from "./AccountGate";
import { useLanguage } from "./LanguageProvider";
import styles from "./ManagerScreen.module.css";
import { PageHeader } from "./PageHeader";
import { PeopleList } from "./PeopleList";
import { ReminderWatcher } from "./ReminderWatcher";
import { WaitingMeetings } from "./WaitingMeetings";

export function ManagerScreen({ initialNow }: { initialNow: number }) {
  const { t } = useLanguage();
  const { manager } = useAccount().profile;
  const { meetings } = useMeetings();
  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings ?? {}} />
      <PageHeader title="managerTitle" intro="managerIntro" />
      {manager ? (
        <>
          <WaitingMeetings initialNow={initialNow} />
          <PeopleList />
        </>
      ) : (
        <p className={styles.notice}>{t("managerOnly")}</p>
      )}
    </main>
  );
}
