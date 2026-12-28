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

export default function Page() {
  return <ScheduleScreen initialNow={currentTime()} />;
}
