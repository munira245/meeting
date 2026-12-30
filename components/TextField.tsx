import type { InputHTMLAttributes, RefObject } from "react";
import { Field } from "./Field";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  label: string;
  error?: string;
  value: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
};

export function TextField({ label, error, value, inputRef, onChange, ...input }: Props) {
  return (
    <Field label={label} error={error}>
      {(control) => (
        <input {...input} {...control} ref={inputRef} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}
