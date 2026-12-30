import type { Metadata } from "next";
import { ManagerScreen } from "@/components/ManagerScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.managerTitle[lang], description: text.managerIntro[lang] };
}

const currentTime = () => Date.now();

export default function Page() {
  return <ManagerScreen initialNow={currentTime()} />;
}
