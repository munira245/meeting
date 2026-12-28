import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "urgent" | "plain" | "danger";
};

export function Button({ variant = "primary", type = "button", ...props }: Props) {
  return <button type={type} className={`${styles.button} ${styles[variant]}`} {...props} />;
}
