"use client";

import { formatNumber } from "@/lib/numbers";
import { slotStart, type SlotId } from "@/lib/schedule";
import { useDepartments } from "@/lib/useDepartments";
import { useMeetings } from "@/lib/useMeetings";
import { useNow } from "@/lib/useNow";
import { useOwnMeetings } from "@/lib/useOwnMeetings";
import { useQuestions } from "@/lib/useQuestions";
import { useAccount } from "./AccountGate";
import { BlockNotice } from "./BlockNotice";
import { ButtonLink } from "./ButtonLink";
import { Card, CardGrid, CardSection } from "./CardSection";
import styles from "./HomeScreen.module.css";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { MeetingCard } from "./MeetingCard";
import { PageHeader } from "./PageHeader";
import { ReminderWatcher } from "./ReminderWatcher";

const SHOWN = 3;

/** What is waiting for the person, and the two things people do most. */
export function HomeScreen({ initialNow }: { initialNow: number }) {
  const { lang, t } = useLanguage();
  const { department: own, manager } = useAccount().profile;
  const now = useNow(initialNow);
  const { meetings } = useMeetings();
  const { meetings: ownMeetings, failed: meetingsFailed } = useOwnMeetings(own);
  const { questions, failed: questionsFailed } = useQuestions();
  const { nameOf } = useDepartments();

  const coming = (ownMeetings ?? [])
    .filter((m) => (m.state === "waiting" || m.state === "confirmed") && slotStart(m.slot) > now)
    .reverse();
  const waiting = (questions ?? []).filter((q) => q.to === own && q.status !== "done");
  const toConfirm = (Object.keys(meetings ?? {}) as SlotId[]).filter(
    (slot) => !meetings?.[slot]?.confirmed && slotStart(slot) > now,
  ).length;

  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings ?? {}} />
      <PageHeader title="homeTitle" intro="homeIntro" />
      <BlockNotice now={now} />
      <div className={styles.actions}>
        <ButtonLink href="/schedule">{t("newMeeting")}</ButtonLink>
        <ButtonLink href="/questions" variant="plain">
          {t("askTitle")}
        </ButtonLink>
        {manager && toConfirm > 0 && (
          <ButtonLink href="/manager" variant="plain">
            {`${t("waitingMeetings")} (${formatNumber(toConfirm, lang)})`}
          </ButtonLink>
        )}
      </div>

      <CardSection title={t("nextMeetings")} count={ownMeetings ? formatNumber(coming.length, lang) : undefined}>
        {(!ownMeetings || meetingsFailed) && <LoadStatus failed={meetingsFailed} />}
        {ownMeetings && !coming.length && <p>{t("noNextMeetings")}</p>}
        <CardGrid>
          {coming.slice(0, SHOWN).map((m) => (
            <MeetingCard key={m.id} slot={m.slot} meeting={m} state={m.state} />
          ))}
        </CardGrid>
        {coming.length > SHOWN && (
          <div>
            <ButtonLink href="/meetings" variant="plain">
              {t("seeAll")}
            </ButtonLink>
          </div>
        )}
      </CardSection>

      <CardSection title={t("questionsForYou")} count={questions ? formatNumber(waiting.length, lang) : undefined}>
        {(!questions || questionsFailed) && <LoadStatus failed={questionsFailed} />}
        {questions && !waiting.length && <p>{t("noQuestionsForYou")}</p>}
        <CardGrid>
          {waiting.slice(0, SHOWN).map((q) => (
            <Card key={q.id}>
              <p>
                {t("from")} <bdi>{nameOf(q.from, lang)}</bdi>
              </p>
              <p className={styles.question}>
                <bdi>{q.question}</bdi>
              </p>
            </Card>
          ))}
        </CardGrid>
        {waiting.length > 0 && (
          <div>
            <ButtonLink href="/questions?mine=1" variant="plain">
              {t("answerThem")}
            </ButtonLink>
          </div>
        )}
      </CardSection>
    </main>
  );
}
