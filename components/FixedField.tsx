import styles from "./FixedField.module.css";

/** Information that people can see but not change here. */
export function FixedField({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className={styles.field}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>
        <bdi>{value}</bdi>
      </p>
      {note && <p className={styles.note}>{note}</p>}
    </div>
  );
}
