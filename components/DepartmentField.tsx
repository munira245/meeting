"use client";

import type { RefObject } from "react";
import { useDepartments } from "@/lib/useDepartments";
import { Field } from "./Field";
import { useLanguage } from "./LanguageProvider";

type Props = {
  label: string;
  error?: string;
  /** null until a department is chosen. */
  value: number | null;
  inputRef: RefObject<HTMLSelectElement | null>;
  autoFocus?: boolean;
  onChange: (value: number | null) => void;
};

export function DepartmentField({ label, error, value, inputRef, autoFocus, onChange }: Props) {
  const { lang, t } = useLanguage();
  const { departments } = useDepartments();
  return (
    <Field label={label} error={error}>
      {(control) => (
        <select
          {...control}
          ref={inputRef}
          autoFocus={autoFocus}
          value={value ?? ""}
          onChange={(e) => onChange(Number(e.target.value) || null)}
        >
          <option value="">{t("chooseDepartment")}</option>
          {departments?.filter((d) => !d.hidden || d.id === value).map((d) => (
            <option key={d.id} value={d.id}>
              {d.name[lang]}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}
