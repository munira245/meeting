"use client";

import { formatMoment } from "@/lib/schedule";
import type { Person } from "@/lib/useAccounts";
import { useDepartments } from "@/lib/useDepartments";
import { Avatar } from "./Avatar";
import { DeleteAccount } from "./DeleteAccount";
import { useLanguage } from "./LanguageProvider";
import styles from "./PersonDetails.module.css";

type Props = { person: Person; own: boolean; onDelete: () => Promise<boolean> };

export function PersonDetails({ person, own, onDelete }: Props) {
  const { lang, t } = useLanguage();
  const { nameOf } = useDepartments();
  return (
    <>
      <span className={person.signedIn ? styles.in : styles.out}>{t(person.signedIn ? "signedIn" : "signedOut")}</span>
      <div className={styles.top}>
        <Avatar person={person} size="medium" />
        <h3 className={styles.name}>
          <bdi>{person.name}</bdi>
          {own && ` (${t("you")})`}
        </h3>
      </div>
      <p>
        <bdi>{person.email}</bdi>
      </p>
      <p>
        {t("personDepartment")} <bdi>{nameOf(person.department, lang)}</bdi>
      </p>
      <p>
        {t("signedUpAt")} {formatMoment(person.signedUpAt, lang)}
      </p>
      {person.lastSignInAt && (
        <p>
          {t("lastSignIn")} {formatMoment(person.lastSignInAt, lang)}
        </p>
      )}
      {!own && (
        <DeleteAccount warning="deletePersonWarning" keep="keepPerson" person={person.name} onDelete={onDelete} />
      )}
    </>
  );
}
