import type { Metadata } from "next";
import { ProfileScreen } from "@/components/ProfileScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.profileTitle[lang], description: text.profileIntro[lang] };
}

export default function Page() {
  return <ProfileScreen />;
}
