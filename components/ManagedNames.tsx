"use client";

import { useState } from "react";
import type { Localized, TextKey } from "@/lib/i18n";
import { formatMoment } from "@/lib/schedule";
import { useDepartments, type Department } from "@/lib/useDepartments";
import { useManagedNames, type NameResult, type NamesKind } from "@/lib/useManagedNames";
import { useNow } from "@/lib/useNow";
import { useVenues, type Venue } from "@/lib/useVenues";
import { Button } from "./Button";
import { Card, CardGrid, CardSection } from "./CardSection";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import styles from "./ManagedNames.module.css";
import { NameForm } from "./NameForm";
import { StatusMessage } from "./StatusMessage";

const problems: Record<Exclude<NameResult, "ok">, TextKey> = {
  taken: "nameTaken",
  lastOne: "lastOne",
  failed: "saveFailed",
};

/** The departments or the venues that people choose from. */
export function ManagedNames({ kind, initialNow }: { kind: NamesKind; initialNow: number }) {
  const { lang, t } = useLanguage();
  const now = useNow(initialNow);
  const departments = useDepartments();
  const venues = useVenues();
  const { busy, add, rename, setHidden, endBlock } = useManagedNames(kind);
  const [message, setMessage] = useState<TextKey | null>(null);
  const [editing, setEditing] = useState<number | string | null>(null);

  const items: (Department | Venue)[] | null = kind === "venues" ? venues.venues : departments.departments;
  const failed = kind === "venues" ? venues.failed : departments.failed;

  async function save(action: Promise<NameResult>, done: TextKey) {
    const result = await action;
    setMessage(result === "ok" ? done : problems[result]);
    return result === "ok";
  }

  async function saveName(id: number | string, name: Localized) {
    const ok = await save(rename(id, name), "savedDone");
    if (ok) setEditing(null);
    return ok;
  }

  return (
    <CardSection title={t(kind)}>
      <StatusMessage message={message} busy={busy} />
      {(!items || failed) && <LoadStatus failed={failed} />}
      <p>{t("hideNote")}</p>
      <CardGrid>
        <Card>
          <h3 className={styles.name}>{t(kind === "venues" ? "addVenue" : "addDepartment")}</h3>
          <NameForm busy={busy} submit="add" onSave={(name) => save(add(name), "addedDone")} />
        </Card>
        {items?.map((item) => {
          const blockedUntil = "blockedUntil" in item ? item.blockedUntil : null;
          const blocked = blockedUntil !== null && Date.parse(blockedUntil) > now;
          return (
            <Card key={item.id}>
              <h3 className={styles.name}>
                <bdi>{item.name[lang]}</bdi>
              </h3>
              <p className={styles.note}>
                <bdi>{item.name[lang === "en" ? "ar" : "en"]}</bdi>
              </p>
              {item.hidden && <p className={styles.note}>{t("isHidden")}</p>}
              {blocked && (
                <p className={styles.blocked}>
                  {t("blockedUntil")} {formatMoment(blockedUntil, lang)}
                </p>
              )}
              {editing === item.id ? (
                <NameForm
                  busy={busy}
                  start={item.name}
                  submit="save"
                  onSave={(name) => saveName(item.id, name)}
                  onClose={() => setEditing(null)}
                />
              ) : (
                <div className={styles.actions}>
                  <Button
                    variant="plain"
                    disabled={busy}
                    aria-label={`${t("rename")}: ${item.name[lang]}`}
                    onClick={() => setEditing(item.id)}
                  >
                    {t("rename")}
                  </Button>
                  <Button
                    variant="plain"
                    disabled={busy}
                    aria-label={`${t(item.hidden ? "show" : "hide")}: ${item.name[lang]}`}
                    onClick={() => void save(setHidden(item.id, !item.hidden), item.hidden ? "shownDone" : "hiddenDone")}
                  >
                    {t(item.hidden ? "show" : "hide")}
                  </Button>
                  {blocked && (
                    <Button disabled={busy} onClick={() => void save(endBlock(Number(item.id)), "blockEnded")}>
                      {t("endBlock")}
                    </Button>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </CardGrid>
    </CardSection>
  );
}
