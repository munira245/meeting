import type { Metadata } from "next";
import { MyMeetingsScreen } from "@/components/MyMeetingsScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.myMeetingsTitle[lang], description: text.myMeetingsIntro[lang] };
}

const currentTime = () => Date.now();

export default function Page() {
  return <MyMeetingsScreen initialNow={currentTime()} />;
}
