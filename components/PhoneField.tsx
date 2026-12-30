"use client";

import type { RefObject } from "react";
import { cleanPhone } from "@/lib/account";
import { useLanguage } from "./LanguageProvider";
import { TextField } from "./TextField";

type Props = {
  error?: string;
  value: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
};

export function PhoneField({ error, value, inputRef, onChange }: Props) {
  const { t } = useLanguage();
  return (
    <TextField
      label={t("phone")}
      error={error}
      type="tel"
      dir="ltr"
      autoComplete="tel-national"
      value={value}
      inputRef={inputRef}
      onChange={(next) => onChange(cleanPhone(next))}
    />
  );
}
