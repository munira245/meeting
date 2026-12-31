"use client";

import { useSyncExternalStore } from "react";
import { parseTheme, THEME_COOKIE, type Theme } from "./theme";

const DARK = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  const media = matchMedia(DARK);
  listeners.add(listener);
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

/** The look on screen now: the person's choice, or else the phone or computer setting. */
const current = (): Theme =>
  parseTheme(document.documentElement.dataset.theme) ?? (matchMedia(DARK).matches ? "dark" : "light");

function setTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  // The server reads this cookie, so the next page opens in the chosen look.
  document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((listener) => listener());
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => "light");
  return { theme, setTheme };
}
