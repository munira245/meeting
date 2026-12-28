import type { RefObject } from "react";
import { DEPARTMENT_MAX } from "@/lib/schedule";
import { Field } from "./Field";

type Props = {
  label: string;
  error?: string;
  value: string;
  inputRef: RefObject<HTMLInputElement | null>;
  autoFocus?: boolean;
  onChange: (value: string) => void;
};

export function DepartmentField({ label, error, value, inputRef, autoFocus, onChange }: Props) {
  return (
    <Field label={label} error={error}>
      {(control) => (
        <input
          {...control}
          ref={inputRef}
          dir={value ? "auto" : undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          maxLength={DEPARTMENT_MAX}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}
