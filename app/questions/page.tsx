import type { Metadata } from "next";
import { QuestionsScreen } from "@/components/QuestionsScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.questionsTitle[lang], description: text.questionsIntro[lang] };
}

type Props = { searchParams: Promise<{ mine?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const mine = Boolean((await searchParams).mine);
  return <QuestionsScreen key={String(mine)} mine={mine} />;
}
