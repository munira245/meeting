"use client";

import { deleteAccount, signOut } from "@/lib/account";
import { useMeetings } from "@/lib/useMeetings";
import { useAccount } from "./AccountGate";
import { Button } from "./Button";
import { DeleteAccount } from "./DeleteAccount";
import { useLanguage } from "./LanguageProvider";
import { PageHeader } from "./PageHeader";
import { PhotoField } from "./PhotoField";
import { ProfileForm } from "./ProfileForm";
import styles from "./ProfileScreen.module.css";
import { ReminderWatcher } from "./ReminderWatcher";

export function ProfileScreen() {
  const { t } = useLanguage();
  const { id } = useAccount().profile;
  const { meetings } = useMeetings();
  return (
    <main className={styles.screen}>
      <ReminderWatcher meetings={meetings ?? {}} />
      <PageHeader title="profileTitle" intro="profileIntro" />
      <section className={styles.card}>
        <PhotoField />
        <ProfileForm />
      </section>
      <section className={styles.account} aria-label={t("account")}>
        <Button variant="plain" onClick={() => void signOut()}>
          {t("logOut")}
        </Button>
        <DeleteAccount warning="deleteWarning" keep="keepAccount" onDelete={() => deleteAccount(id)} />
      </section>
    </main>
  );
}
