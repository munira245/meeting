"use client";

import { noFilter, type QuestionFilter, type QuestionStatus } from "@/lib/questions";
import type { TextKey } from "@/lib/i18n";
import { useDepartments } from "@/lib/useDepartments";
import { Button } from "./Button";
import { Field } from "./Field";
import { useLanguage } from "./LanguageProvider";
import styles from "./QuestionFilters.module.css";
import { TextField } from "./TextField";

const statuses: { id: QuestionStatus; label: TextKey }[] = [
  { id: "open", label: "statusOpen" },
  { id: "meeting", label: "meetingRequired" },
  { id: "done", label: "done" },
];

type Props = { filter: QuestionFilter; onChange: (filter: QuestionFilter) => void };

export function QuestionFilters({ filter, onChange }: Props) {
  const { lang, t } = useLanguage();
  const { departments } = useDepartments();
  const filtering = JSON.stringify(filter) !== JSON.stringify(noFilter);
  return (
    <div className={styles.filters} role="search" aria-label={t("search")}>
      <TextField
        label={t("search")}
        type="search"
        dir={filter.words ? "auto" : undefined}
        value={filter.words}
        onChange={(words) => onChange({ ...filter, words })}
      />
      <Field label={t("filterDepartment")}>
        {(control) => (
          <select
            {...control}
            value={filter.department ?? ""}
            onChange={(e) => onChange({ ...filter, department: Number(e.target.value) || null })}
          >
            <option value="">{t("all")}</option>
            {departments?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name[lang]}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label={t("filterStatus")}>
        {(control) => (
          <select
            {...control}
            value={filter.status ?? ""}
            onChange={(e) => onChange({ ...filter, status: statuses.find((s) => s.id === e.target.value)?.id ?? null })}
          >
            <option value="">{t("all")}</option>
            {statuses.map((s) => (
              <option key={s.id} value={s.id}>
                {t(s.label)}
              </option>
            ))}
          </select>
        )}
      </Field>
      <div className={styles.last}>
        <label className={styles.mine}>
          <input
            type="checkbox"
            checked={filter.mine}
            onChange={(e) => onChange({ ...filter, mine: e.target.checked })}
          />
          {t("onlyMine")}
        </label>
        {filtering && (
          <Button variant="plain" onClick={() => onChange(noFilter)}>
            {t("clearFilters")}
          </Button>
        )}
      </div>
    </div>
  );
}
