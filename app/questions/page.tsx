import type { Metadata } from "next";
import { QuestionsScreen } from "@/components/QuestionsScreen";
import { listMeetings } from "@/lib/db";
import { text } from "@/lib/i18n";
import { listQuestions } from "@/lib/questionsDb";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.questionsTitle[lang], description: text.questionsIntro[lang] };
}

export default function Page() {
  return <QuestionsScreen initialQuestions={listQuestions()} initialMeetings={listMeetings()} />;
}
