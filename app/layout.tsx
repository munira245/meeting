import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/components/LanguageProvider";
import { dirOf, LANG_COOKIE, parseLang, text } from "@/lib/i18n";
import "./globals.css";

const font = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
});

const getLang = async () => parseLang((await cookies()).get(LANG_COOKIE)?.value);

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: text.title[lang], description: text.intro[lang] };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={dirOf(lang)} className={font.className}>
      <body>
        <LanguageProvider lang={lang}>{children}</LanguageProvider>
      </body>
    </html>
  );
}
