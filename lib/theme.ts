export type Theme = "light" | "dark";

export const THEME_COOKIE = "theme";

/** Without a choice, the page follows the phone or computer. */
export const parseTheme = (value?: string): Theme | undefined =>
  value === "light" || value === "dark" ? value : undefined;
