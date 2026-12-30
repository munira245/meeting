"use client";

import { useState } from "react";
import type { TextKey } from "@/lib/i18n";
import { formatNumber } from "@/lib/numbers";
import { useAccounts } from "@/lib/useAccounts";
import { useAccount } from "./AccountGate";
import { Card, CardGrid, CardSection } from "./CardSection";
import { useLanguage } from "./LanguageProvider";
import { LoadStatus } from "./LoadStatus";
import { PersonDetails } from "./PersonDetails";
import { StatusMessage } from "./StatusMessage";

/** Everyone who has signed up, newest first. */
export function PeopleList() {
  const { lang, t } = useLanguage();
  const { id: ownId } = useAccount().profile;
  const { people, failed, busy, remove } = useAccounts();
  const [message, setMessage] = useState<TextKey | null>(null);

  async function removePerson(id: string) {
    setMessage(null);
    const { result } = await remove(id);
    // "missing" means that the account was already deleted.
    if (result === "failed") return false;
    setMessage("accountDeleted");
    return true;
  }

  return (
    <CardSection title={t("people")} count={people ? formatNumber(people.length, lang) : undefined}>
      <StatusMessage message={message} busy={busy} />
      {(!people || failed) && <LoadStatus failed={failed} />}
      <CardGrid>
        {people?.map((person) => (
          <Card key={person.id}>
            <PersonDetails person={person} own={person.id === ownId} onDelete={() => removePerson(person.id)} />
          </Card>
        ))}
      </CardGrid>
    </CardSection>
  );
}
