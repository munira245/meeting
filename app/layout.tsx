import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { AccountGate } from "@/components/AccountGate";
import { LanguageProvider } from "@/components/LanguageProvider";
import { dirOf, text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";
import "./globals.css";

const font = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.questionsTitle[lang], description: text.questionsIntro[lang] };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={dirOf(lang)} className={font.className}>
      <body>
        <LanguageProvider lang={lang}>
          <AccountGate>{children}</AccountGate>
        </LanguageProvider>
      </body>
    </html>
  );
}
