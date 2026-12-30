"use client";

import { useEffect, useState } from "react";
import { loadPhoto } from "@/lib/photo";
import styles from "./Avatar.module.css";

type Props = { person: { id: string; name: string; photoAt: string | null }; size: "small" | "medium" | "large" };

/** The person's photo in a circle, or the first letter of their name. The name is always written nearby. */
export function Avatar({ person: { id, name, photoAt }, size }: Props) {
  const [photo, setPhoto] = useState<{ of: string; address: string } | null>(null);
  const key = photoAt && `${id} ${photoAt}`;

  useEffect(() => {
    if (!photoAt || !key) return;
    let stopped = false;
    loadPhoto(id, photoAt).then(
      (address) => !stopped && setPhoto({ of: key, address }),
      () => {},
    );
    return () => {
      stopped = true;
    };
  }, [id, photoAt, key]);

  return (
    <span className={`${styles.circle} ${styles[size]}`} aria-hidden="true">
      {photo && photo.of === key ? (
        // eslint-disable-next-line @next/next/no-img-element -- a private photo that only this browser can open
        <img src={photo.address} alt="" className={styles.photo} />
      ) : (
        [...name.trim()][0]?.toLocaleUpperCase()
      )}
    </span>
  );
}
