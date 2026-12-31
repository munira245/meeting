import type { Metadata } from "next";
import { ScheduleScreen } from "@/components/ScheduleScreen";
import { isRealDate } from "@/lib/dates";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.title[lang], description: text.intro[lang] };
}

const currentTime = () => Date.now();

type Props = { searchParams: Promise<{ question?: string | string[]; venue?: string | string[]; date?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  // Set when the person comes from a question that needs a meeting.
  const { question, venue, date } = await searchParams;
  const questionId = Number(question) || null;
  // Set when the person comes from a meeting, to show its place in the timetable.
  const start = typeof venue === "string" && typeof date === "string" && isRealDate(date) ? { venue, date } : null;
  return (
    <ScheduleScreen
      key={`${questionId} ${start?.venue} ${start?.date}`}
      questionId={questionId}
      start={start}
      initialNow={currentTime()}
    />
  );
}
