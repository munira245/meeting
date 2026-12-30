import type { Metadata } from "next";
import { SignInScreen } from "@/components/SignInScreen";
import { text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.signIn[lang], description: text.signInIntro[lang] };
}

export default function Page() {
  return <SignInScreen />;
}
