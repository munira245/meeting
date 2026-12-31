"use client";

import Image from "next/image";
import icon from "@/app/icon.svg";
import { useLanguage } from "./LanguageProvider";
import styles from "./Logo.module.css";

/** The same picture as in the browser tab, with the name of the site. */
export function Logo() {
  const { t } = useLanguage();
  return (
    <p className={styles.logo}>
      <Image src={icon} alt="" width={64} height={64} priority />
      {t("siteName")}
    </p>
  );
}
