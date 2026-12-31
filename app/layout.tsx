import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { AccountGate } from "@/components/AccountGate";
import { LanguageProvider } from "@/components/LanguageProvider";
import { dirOf, text } from "@/lib/i18n";
import { getLang } from "@/lib/serverLang";
import { getTheme } from "@/lib/serverTheme";
import "./globals.css";

const font = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.homeTitle[lang], description: text.homeIntro[lang] };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [lang, theme] = await Promise.all([getLang(), getTheme()]);
  return (
    <html lang={lang} dir={dirOf(lang)} data-theme={theme} className={font.className}>
      <body>
        <LanguageProvider lang={lang}>
          <AccountGate>{children}</AccountGate>
        </LanguageProvider>
      </body>
    </html>
  );
}
