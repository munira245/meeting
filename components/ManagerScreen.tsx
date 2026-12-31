"use client";

import { useState } from "react";
import { text } from "@/lib/i18n";
import { useMeetings } from "@/lib/useMeetings";
import { useAccount } from "./AccountGate";
import { useLanguage } from "./LanguageProvider";
import { ManagedNames } from "./ManagedNames";
import styles from "./ManagerScreen.module.css";
import { NumbersPanel } from "./NumbersPanel";
import { PageHeader } from "./PageHeader";
import { PeopleList } from "./PeopleList";
import { ReminderWatcher } from "./ReminderWatcher";
import { TabGroup } from "./TabGroup";
import { WaitingMeetings } from "./WaitingMeetings";

const tabs = [
  { id: "meetings", label: text.tabMeetings },
  { id: "people", label: text.people },
  { id: "numbers", label: text.numbers },
  { id: "departments", label: text.departments },
  { id: "venues", label: text.venues },
] as const;

export function ManagerScreen({ initialNow }: { initialNow: number }) {
  const { t } = useLanguage();
  const { manager } = useAccount().profile;
  const { meetings } = useMeetings();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("meetings");
  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings ?? {}} />
      <PageHeader title="managerTitle" intro="managerIntro" />
      {manager ? (
        <>
          <div className={styles.tabs}>
            <TabGroup label={t("managerTitle")} options={tabs} active={tab} onChange={setTab} />
          </div>
          {tab === "meetings" && <WaitingMeetings initialNow={initialNow} />}
          {tab === "people" && <PeopleList />}
          {tab === "numbers" && <NumbersPanel />}
          {(tab === "departments" || tab === "venues") && <ManagedNames key={tab} kind={tab} initialNow={initialNow} />}
        </>
      ) : (
        <p className={styles.notice}>{t("managerOnly")}</p>
      )}
    </main>
  );
}
