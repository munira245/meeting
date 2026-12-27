"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { LANG_COOKIE, text, type Lang, type TextKey } from "@/lib/i18n";

const LanguageContext = createContext<Lang>("en");

export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LanguageContext value={lang}>{children}</LanguageContext>;
}

export function useLanguage() {
  const lang = useContext(LanguageContext);
  const router = useRouter();
  return {
    lang,
    t: (key: TextKey) => text[key][lang],
    // The server reads this cookie and sets the page language and direction.
    setLang: (next: Lang) => {
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    },
  };
}
