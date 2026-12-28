import type { Metadata } from "next";
import { ScheduleScreen } from "@/components/ScheduleScreen";
import { currentTime, listMeetings } from "@/lib/db";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.title[lang], description: text.intro[lang] };
}

export default function Page() {
  return <ScheduleScreen initialMeetings={listMeetings()} initialNow={currentTime()} />;
}
