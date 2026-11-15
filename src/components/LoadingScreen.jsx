'use client';

import { BookOpen, Sparkles } from 'lucide-react';
import styles from './LoadingScreen.module.css';

export default function LoadingScreen({ message = 'Loading', fullScreen = false, compact = false }) {
  const status = String(message).replace(/[.…]+\s*$/, '').trim();

  return (
    <section
      className={`${styles.stage} ${fullScreen ? styles.fullScreen : ''} ${compact ? styles.compact : ''}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className={styles.card}>
        <div className={styles.visual} aria-hidden="true">
          <span className={styles.orbit} />
          <span className={styles.spinner} />
          <span className={styles.spinnerInner} />
          <span className={styles.iconTile}><BookOpen size={25} strokeWidth={1.8} /></span>
          <Sparkles className={styles.sparkle} size={16} />
        </div>

        <div className={styles.brand}>
          <span>AGIOS</span>
          <span className={styles.brandAccent}>BIBLE</span>
        </div>
        <p className={styles.message}>{status || 'Loading'}</p>
        <div className={styles.progressTrack} aria-hidden="true">
          <span className={styles.progressGlow} />
        </div>
      </div>
    </section>
  );
}
