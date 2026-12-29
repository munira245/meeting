import type { Metadata } from "next";
import { ScheduleScreen } from "@/components/ScheduleScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.title[lang], description: text.intro[lang] };
}

const currentTime = () => Date.now();

type Props = { searchParams: Promise<{ question?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  // Set when the person comes from a question that needs a meeting.
  const questionId = Number((await searchParams).question) || null;
  return <ScheduleScreen key={questionId} questionId={questionId} initialNow={currentTime()} />;
}
