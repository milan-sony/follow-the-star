import styles from "./BootScreen.module.css";

/** Minimal night-sky screen shown while the device check and game chunk load. */
export default function BootScreen({ label = "Following the star…" }: { label?: string }) {
  return (
    <div className={styles.boot} role="status" aria-live="polite">
      <div className={styles.star} aria-hidden="true" />
      <p className={styles.label}>{label}</p>
    </div>
  );
}
