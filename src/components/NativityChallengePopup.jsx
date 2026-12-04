"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Star, X } from 'lucide-react';
import { useLanguage } from '../app/context/LanguageContext';
import styles from './NativityChallengePopup.module.css';

const ANNOUNCEMENT_KEY = 'agios_nativity_challenge_2026_popup_v1_seen';

export default function NativityChallengePopup() {
  const { strings, isFirstTime, isHydrated } = useLanguage();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const nativityStrings = strings?.nativity || strings?.home?.nativity || {};

  useEffect(() => {
    if (!isHydrated || isFirstTime) return;

    try {
      if (localStorage.getItem(ANNOUNCEMENT_KEY)) return;
      localStorage.setItem(ANNOUNCEMENT_KEY, 'true');
      setIsOpen(true);
    } catch (error) {
      console.error('Nativity challenge announcement preference failed:', error);
      setIsOpen(true);
    }
  }, [isFirstTime, isHydrated]);

  if (!isOpen) return null;

  const dismiss = () => setIsOpen(false);
  const openChallenge = () => {
    dismiss();
    router.push('/nativity');
  };

  return (
    <div className={styles.overlay} onClick={dismiss}>
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="nativity-challenge-title"
        aria-describedby="nativity-challenge-description"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className={styles.closeButton}
          aria-label={nativityStrings.challenge_popup_dismiss || 'Close'}
          onClick={dismiss}
        >
          <X size={20} />
        </button>

        <div className={styles.icon} aria-hidden="true">
          <Star size={34} fill="currentColor" />
          <Sparkles size={20} />
        </div>

        <h2 id="nativity-challenge-title">
          {nativityStrings.challenge_popup_title || 'Start the 2026 Nativity Challenge'}
        </h2>
        <p id="nativity-challenge-description">
          {nativityStrings.challenge_popup_description || 'Complete the Christmas challenge badges and earn the Chosen Star badge.'}
        </p>

        <button type="button" className={styles.actionButton} onClick={openChallenge}>
          {nativityStrings.challenge_popup_action || 'Start the challenge'}
        </button>
      </section>
    </div>
  );
}
