"use client";

import { useRef, useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { removePhoto, uploadPhoto } from "@/lib/photo";
import { useAccount } from "./AccountGate";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { useLanguage } from "./LanguageProvider";
import styles from "./PhotoField.module.css";
import { StatusMessage } from "./StatusMessage";

/** The person's own photo, with buttons to add, change or remove it. */
export function PhotoField() {
  const { t } = useLanguage();
  const { profile, setProfile } = useAccount();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<TextKey | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function save(action: ReturnType<typeof uploadPhoto>, done: TextKey) {
    setBusy(true);
    setMessage("photoSaving");
    const answer = await action.catch(() => ({ problem: "saveFailed" as const }));
    setBusy(false);
    if ("problem" in answer) return setMessage(answer.problem);
    setProfile({ ...profile, photoAt: answer.photoAt });
    setMessage(done);
  }

  return (
    <div className={styles.field} role="group" aria-label={t("photo")}>
      <Avatar person={profile} size="large" />
      <div className={styles.side}>
        <div className={styles.actions}>
          <Button variant="plain" disabled={busy} onClick={() => fileRef.current?.click()}>
            {t(profile.photoAt ? "changePhoto" : "uploadPhoto")}
          </Button>
          {profile.photoAt && (
            <Button variant="danger" disabled={busy} onClick={() => void save(removePhoto(profile.id), "photoRemoved")}>
              {t("removePhoto")}
            </Button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            // Lets the person choose the same file again.
            e.target.value = "";
            if (file) void save(uploadPhoto(profile.id, file), "photoSaved");
          }}
        />
        <p className={styles.note}>{t("photoNote")}</p>
        <StatusMessage message={message} busy={busy} />
      </div>
    </div>
  );
}
