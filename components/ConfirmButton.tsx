"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";

type Props = {
  label: TextKey;
  /** What the second button says. */
  sure: TextKey;
  keep: TextKey;
  /** What it is about, when there are several on the screen. */
  about: string;
  busy: boolean;
  onConfirm: () => void;
};

/** A button that asks once more before it does something. */
export function ConfirmButton({ label, sure, keep, about, busy, onConfirm }: Props) {
  const { t } = useLanguage();
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <Button variant="danger" disabled={busy} aria-label={`${t(label)}: ${about}`} onClick={() => setAsking(true)}>
        {t(label)}
      </Button>
    );
  return (
    <>
      <Button
        variant="urgent"
        disabled={busy}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {t(sure)}
      </Button>
      <Button variant="plain" autoFocus disabled={busy} onClick={() => setAsking(false)}>
        {t(keep)}
      </Button>
    </>
  );
}
