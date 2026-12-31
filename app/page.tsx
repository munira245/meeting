import type { Metadata } from "next";
import { HomeScreen } from "@/components/HomeScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.homeTitle[lang], description: text.homeIntro[lang] };
}

const currentTime = () => Date.now();

export default function Page() {
  return <HomeScreen initialNow={currentTime()} />;
}
