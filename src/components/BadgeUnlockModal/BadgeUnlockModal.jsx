'use client';

import React, { useEffect, useState } from 'react';
import styles from './BadgeUnlockModal.module.css';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Share2, Trophy, ArrowRight, Flame, BookOpen, BrainCircuit, Target, MapPin, Heart, Zap, Lock, CalendarCheck, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { useLanguage } from '../../app/context/LanguageContext';

const BadgeUnlockModal = ({ badge, onClose }) => {
  const router = useRouter();
  const { strings, dir } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!badge) return null;

  const badgeId = badge?.id || '';
  const IconComponent = badgeId.startsWith('streak_') ? Flame
    : /^(reader_|testament_|bible_)/.test(badgeId) ? BookOpen
    : /^(quiz_|scholar_)/.test(badgeId) ? BrainCircuit
    : badgeId.startsWith('plan_') ? CalendarCheck
    : badgeId.startsWith('map_') ? MapPin
    : badgeId.startsWith('favorite_') ? Heart
    : badgeId.startsWith('accuracy_') ? Target
    : badgeId.startsWith('secret_') ? Lock
    : badgeId.startsWith('tech_') ? Zap
    : Trophy;

  const rarity = String(badge?.rarity || '').toLowerCase();
  const rarityClass = /عادي|common|commun|gewöhnlich/.test(rarity) ? 'common'
    : /مميز|uncommon|peu commun|ungewöhnlich/.test(rarity) ? 'uncommon'
    : /نادر|rare|selten/.test(rarity) ? 'rare'
    : /أسطوري|epic|épique|episch/.test(rarity) ? 'epic'
    : /خرافي|mythic|mythique|mythisch/.test(rarity) ? 'mythic'
    : /سري|secret|geheim/.test(rarity) ? 'secret' : 'common';

  const handleShare = async () => {
    const text = strings.components.badges.share_text
      .replace('{badge}', badge.name)
      .replace('{req}', badge.requirement);

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share({
          title: strings.components.badges.share_title,
          text: text,
          url: 'https://agios-bible.com/',
          dialogTitle: strings.components.badges.share_dialog,
        });
      } else if (navigator.share) {
        await navigator.share({
          title: strings.components.badges.share_title,
          text: text,
          url: 'https://agios-bible.com/'
        });
      }
    } catch (err) {
      console.log('Share error', err);
    }
  };

  return (
    <motion.div
      className={styles.overlay}
      dir={dir}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={styles.modal}
        transition={{ duration: 0.2 }}
      >
        {!isMobile && <div className={styles.topShine} />}

        <button className={styles.closeBtn} onClick={onClose}>
          <X size={20} />
        </button>

        <div className={styles.celebrationText}>
          <Sparkles size={18} />
          {strings.components.badges.congrats}
          <Sparkles size={18} />
        </div>

        <div className={styles.badgeDisplay}>
          <div className={styles.badgeStage}>
            {!isMobile && <div className={styles.rays} />}
            <div className={styles.iconWrapper}>
              <div className={styles.iconInner}>
                <IconComponent size={50} strokeWidth={1.5} />
              </div>
            </div>
          </div>

          <div className={`${styles.rarityTag} ${styles[`rarity_${rarityClass}`]}`}>
            {badge.rarity}
          </div>

          <h2 className={styles.badgeName}>{badge.name}</h2>
        </div>

        <p className={styles.description}>{badge.requirement}</p>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={handleShare}>
            <Share2 size={20} /> {strings.components.badges.share_achievement}
          </button>
          <button className={styles.secondaryBtn} onClick={() => { router.push('/points'); onClose(); }}>
            {strings.components.badges.view_all}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default BadgeUnlockModal;
