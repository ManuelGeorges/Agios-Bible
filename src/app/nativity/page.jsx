"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import styles from './Nativity.module.css';
import adventData from '../data/decemberAdvent.json';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  Sparkles, Star, Calendar, Check, Lock, X,
  Share2, BookOpen, Clock, Heart, Award,
  ChevronLeft, ChevronRight, CheckCircle2,
  Gift, Flame, ArrowRight, BookMarked, ExternalLink
} from 'lucide-react';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { getCairoDateInfo } from '../../lib/dateUtils';
import { languageManager } from '../../services/languageManager';
import { auth, db } from '../../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { getChristmasChallengeProgress, CHOSEN_STAR_BADGES } from '../../lib/christmasChallenge';
import { ensureReferralCode, getShareAppUrl } from '../../lib/referrals';

const STORAGE_KEY = 'agios_december_completed_days';

// إمكانية إلغاء القفل مؤقتاً للاختبار والمراجعة (عند الانتهاء تُعاد إلى false)
const TEMPORARY_UNLOCK_ALL_FOR_TESTING = false;

export default function NativityJourneyPage() {
  const { formatNumber, strings, language, bookNames } = useLanguage();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [completedDays, setCompletedDays] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedBibleVerse, setSelectedBibleVerse] = useState(null);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [bibleVerseCache, setBibleVerseCache] = useState({});
  const [challengeProgress, setChallengeProgress] = useState(null);
  const [challengeUser, setChallengeUser] = useState(null);
  const [challengeAuthReady, setChallengeAuthReady] = useState(false);

  const nativityStrings = strings?.nativity || strings?.home?.nativity || {};
  const challengeBadgeStrings = nativityStrings.challenge_badges || strings?.challenge_badges || {};
  const displayedChallengeProgress = challengeProgress || getChristmasChallengeProgress({});
  const profileStrings = strings?.profile || strings?.home?.profile || {};
  const t = useCallback((key, values = {}) => {
    let text = nativityStrings[key] || key;
    Object.entries(values).forEach(([name, value]) => {
      text = text.replaceAll(`{${name}}`, String(value));
    });
    return text;
  }, [nativityStrings]);

  const getLocalizedDay = useCallback((dayItem) => {
    if (language === 'en' && dayItem?.en) {
      return {
        title: dayItem.en.title,
        theme: dayItem.en.theme,
        reference: dayItem.reference,
        keyVerse: dayItem.keyVerse,
        devotional: dayItem.en.devotional,
        prayer: dayItem.en.prayer,
        source: dayItem.en.source || dayItem.source
      };
    }
    if (language === 'ar') return dayItem;
    const localized = dayItem?.translations?.[language];
    return localized || dayItem;
  }, [language]);

  const localizedBibleBook = useCallback((dayItem) => {
    if (Array.isArray(bookNames)) {
      const match = bookNames.find((book) => book.book_id === dayItem?.book_id);
      if (match) return match.name;
    }
    return dayItem?.bibleBook;
  }, [bookNames]);

  // تحديد تاريخ اليوم في ديسمبر
  const todayInfo = useMemo(() => {
    return getCairoDateInfo();
  }, []);

  // رقم اليوم النشط في ديسمبر بناءً على التاريخ الفعلي الدقيق
  const currentDecemberDay = useMemo(() => {
    const { month, day } = todayInfo;

    // إذا كنا داخل شهر ديسمبر فعلاً (شهر 12)
    if (month === 12) {
      return day; // من 1 إلى 31 حسب اليوم الحقيقي
    }

    // إذا كان التاريخ الحالي قبل شهر ديسمبر (مثلاً أواخر نوفمبر 29 أو 30)
    // لا يفتح أي يوم إطلاقاً! يبدأ التحدي الفعلي يوم 1 ديسمبر
    if (month < 12) {
      return 0; // 0 يعني التحدي لم يبدأ بعد وكل الأيام مقفلة
    }

    // إذا كان التاريخ بعد شهر ديسمبر (يناير وما بعده) تكون جميع أيام ديسمبر مفتوحة
    return 31;
  }, [todayInfo]);

  // استرجاع الأيام المكتملة المخزنة محلياً
  useEffect(() => {
    setMounted(true);

    const loadProgress = async () => {
      try {
        const { value } = await Preferences.get({ key: STORAGE_KEY });
        if (value) {
          setCompletedDays(JSON.parse(value));
        } else {
          const local = localStorage.getItem(STORAGE_KEY);
          if (local) {
            setCompletedDays(JSON.parse(local));
          }
        }
      } catch (err) {
        console.error("Error loading nativity progress:", err);
      }
    };

    loadProgress();
  }, []);

  // حساب العداد التنازلي لعيد الميلاد المجيد (7 يناير)
  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      let targetYear = now.getFullYear();
      
      // إذا كان الوقت الحالي بعد 7 يناير، يكون الهدف 7 يناير من العام القادم
      let targetDate = new Date(targetYear, 0, 7, 0, 0, 0); // 7 Jan
      if (now.getMonth() === 0 && now.getDate() > 7) {
        targetDate = new Date(targetYear + 1, 0, 7, 0, 0, 0);
      } else if (now.getMonth() > 0) {
        targetDate = new Date(targetYear + 1, 0, 7, 0, 0, 0);
      }

      const diff = targetDate.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // حفظ إتمام اليوم
  const toggleCompleteDay = async (dayNumber) => {
    let updated;
    const isCompleted = completedDays.includes(dayNumber);

    if (isCompleted) {
      updated = completedDays.filter(d => d !== dayNumber);
      toast(t('toast_uncompleted'));
    } else {
      updated = [...completedDays, dayNumber];
      toast.success(t('toast_completed', { day: formatNumber(dayNumber) }), {
        icon: '⭐',
        duration: 3500
      });
    }

    setCompletedDays(updated);
    try {
      const valStr = JSON.stringify(updated);
      await Preferences.set({ key: STORAGE_KEY, value: valStr });
      localStorage.setItem(STORAGE_KEY, valStr);
    } catch (e) {
      console.error("Error saving nativity day:", e);
    }
  };

  // فتح الشاهد في الكتاب المقدس
  const openBiblePassage = (dayItem) => {
    if (!dayItem) return;
    const book = localizedBibleBook(dayItem) || dayItem.bibleBook || 'لوقا';
    const chapter = dayItem.chapter || 1;
    setSelectedDay(null);
    router.push(`/bible?book=${encodeURIComponent(book)}&chapter=${chapter}`);
  };

  // فتح يوم معين
  const handleDayClick = (dayItem) => {
    // الأيام تفتح إذا كان وضع الاختبار مفعلاً، أو إذا بدأ شهر ديسمبر وكان اليوم <= اليوم الفعلي أو مكتمل سابقاً
    const isUnlocked = TEMPORARY_UNLOCK_ALL_FOR_TESTING || (currentDecemberDay > 0 && (dayItem.day <= currentDecemberDay || completedDays.includes(dayItem.day)));
    if (!isUnlocked) {
      if (todayInfo.month < 12) {
        toast(t('toast_starts_dec1', { date: formatDayDate(dayItem.day) }), {
          icon: '🔒',
          duration: 3000
        });
      } else {
        toast(t('toast_unlocked_on', { date: formatDayDate(dayItem.day) }), {
          icon: '🔒',
          duration: 2500
        });
      }
      return;
    }
    setSelectedDay(dayItem);
  };

  // مشاركة آية وتأمل اليوم
  const handleShareDay = async (dayItem) => {
    const localized = getLocalizedDay(dayItem);
    const verseText = selectedDay?.day === dayItem.day
      ? (selectedBibleVerse || localized.keyVerse)
      : localized.keyVerse;
    const textToShare = `${localized.title}\n\n${verseText}\n\n«${localized.devotional}»\n\n${t('share_suffix')}\nhttps://agios-bible.com/nativity`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: localized.title,
          text: textToShare,
          url: 'https://agios-bible.com/nativity'
        });
      } else {
        await Share.share({
          title: localized.title,
          text: textToShare,
          dialogTitle: t('share_dialog_title')
        });
      }
    } catch (err) {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(textToShare);
        toast.success(t('toast_copied'));
      }
    }
  };

  const handleInviteFriend = async () => {
    const referralCode = auth.currentUser
      ? await ensureReferralCode(auth.currentUser)
      : null;
    const shareUrl = getShareAppUrl(referralCode);
    const shareText = profileStrings.share_text || '';
    const shareData = {
      title: profileStrings.share_title || 'Agios Bible',
      text: `${shareText}\n${shareUrl}`,
      url: shareUrl
    };

    try {
      if (Capacitor.isNativePlatform()) {
        await Share.share(shareData);
      } else if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.text);
        toast.success(profileStrings.share_invite_copied || 'Invitation message and link copied');
      } else {
        toast.error(profileStrings.share_not_supported || 'Sharing is not supported');
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.error('Nativity invite sharing failed:', error);
        toast.error(profileStrings.share_not_supported || 'Sharing failed');
      }
    }
  };

  const progressPercent = Math.round((completedDays.length / 31) * 100);

  const formatDayDate = useCallback((dayNumber) => {
    if (language === 'ar') return `${formatNumber(dayNumber)} ديسمبر`;
    if (language === 'fr') return `${formatNumber(dayNumber)} décembre`;
    if (language === 'de') return `${formatNumber(dayNumber)}. Dezember`;
    return `December ${formatNumber(dayNumber)}`;
  }, [language, formatNumber]);

  const getBibleVerse = useCallback(async (dayItem) => {
    if (!dayItem) return null;
    const cacheKey = `${language}-${dayItem.book_id}-${dayItem.chapter}-${dayItem.verse}`;
    if (bibleVerseCache[cacheKey]) return bibleVerseCache[cacheKey];

    const folderMap = { ar: 'arabic', en: 'English', fr: 'French', de: 'german' };
    const fileMap = {
      ar: 'ar_svd_no_tashkeel.json',
      en: 'en_web.json',
      fr: 'fr_segond.json',
      de: 'de_luther.json'
    };

    try {
      const bibleData = await languageManager.getFile(folderMap[language] || 'arabic', fileMap[language] || fileMap.ar);
      const bibleBook = Array.isArray(bibleData)
        ? bibleData.find((book) =>
            book.book_id?.toUpperCase() === dayItem.book_id?.toUpperCase() ||
            book.abbrev?.toUpperCase() === dayItem.book_id?.toUpperCase()
          )
        : null;
      const chapter = bibleBook?.chapters?.[dayItem.chapter - 1];
      const verse = chapter?.[dayItem.verse - 1];

      if (verse) {
        setBibleVerseCache((prev) => ({ ...prev, [cacheKey]: verse }));
        return verse;
      }
    } catch (error) {
      console.error('Nativity Bible verse load error:', error);
    }

    return getLocalizedDay(dayItem)?.keyVerse || dayItem.keyVerse;
  }, [language, bibleVerseCache, getLocalizedDay]);

  // تحديث الآية المحددة عند تغيير اليوم أو اللغة
  useEffect(() => {
    if (selectedDay) {
      const fetchVerse = async () => {
        const verse = await getBibleVerse(selectedDay);
        setSelectedBibleVerse(verse);
      };

      fetchVerse();
    }
  }, [selectedDay, language, getBibleVerse]);

  // Subscribe to live profile data for the Christmas challenge.
  useEffect(() => {
    let unsubscribeProfile = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeProfile();
      setChallengeUser(user);
      setChallengeAuthReady(true);

      if (!user) {
        setChallengeProgress(null);
        return;
      }

      unsubscribeProfile = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
        if (!snapshot.exists()) {
          setChallengeProgress(getChristmasChallengeProgress({}));
          return;
        }
        setChallengeProgress(getChristmasChallengeProgress(snapshot.data()));
      });
    });

    return () => {
      unsubscribeProfile();
      unsubscribeAuth();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div className={styles.container}>
      {/* بطاقة البداية والعداد التنازلي للميلاد */}
      <section className={styles.heroCard}>
        <div className={styles.heroBadge}>
          <Sparkles size={16} />
          <span>{t('badge')}</span>
        </div>

        <h1 className={styles.heroTitle}>{t('title')}</h1>
        <p className={styles.heroSubtitle}>{t('subtitle')}</p>

        <div className={styles.countdownContainer}>
          <div className={styles.countdownLabel}>
            <Clock size={16} />
            <span>{t('countdown_label')}</span>
          </div>

          <div className={styles.countdownGrid}>
            <div className={styles.countdownBox}>
              <span className={styles.countdownValue}>{formatNumber(timeLeft.days)}</span>
              <span className={styles.countdownUnit}>{t('days')}</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownValue}>{formatNumber(timeLeft.hours)}</span>
              <span className={styles.countdownUnit}>{t('hours')}</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownValue}>{formatNumber(timeLeft.minutes)}</span>
              <span className={styles.countdownUnit}>{t('minutes')}</span>
            </div>
            <div className={styles.countdownBox}>
              <span className={styles.countdownValue}>{formatNumber(timeLeft.seconds)}</span>
              <span className={styles.countdownUnit}>{t('seconds')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* شريط الإنجاز والمتابعة */}
      <section className={styles.trackerCard}>
        <div className={styles.trackerHeader}>
          <div className={styles.trackerTitle}>
            <Award size={20} color="#f59e0b" />
            <span>{t('progress_title')}</span>
          </div>
          <div className={styles.trackerStats}>
            {t('days_of_31', { done: formatNumber(completedDays.length), total: formatNumber(31), percent: formatNumber(progressPercent) })}
          </div>
        </div>

        <div className={styles.progressBarTrack}>
          <div className={styles.progressBarFill} style={{ width: `${progressPercent}%` }} />
        </div>

        <div className={styles.trackerFooter}>
          <span>{progressPercent === 100 ? t('finished_journey') : t('keep_going')}</span>
          <span>{t('points_earned', { points: formatNumber(completedDays.length * 25) })}</span>
        </div>
      </section>

      {/* بطاقة النجمة المختارة */}
      {challengeAuthReady && (
        <section className={`${styles.challengeSection} ${!challengeUser ? styles.challengeSectionLocked : ''}`}>
          <div className={styles.challengeContent} aria-hidden={!challengeUser}>
            <section className={styles.chosenStarCard}>
              <div className={styles.chosenStarIcon}>✦</div>
              <div className={styles.chosenStarCopy}>
                <span className={styles.chosenStarEyebrow}>Christmas Challenge 2026</span>
                <h2>{challengeBadgeStrings.chosen_star?.name || 'The Chosen Star'}</h2>
                <p>{challengeUser ? `${displayedChallengeProgress.completedConditions} / 7 conditions completed` : '0 / 7 conditions completed'}</p>
              </div>
            </section>

            <section className={styles.challengeBadgesGrid}>
              {[
                ['login28', 'login', '28', displayedChallengeProgress.counts.login, 28, null],
                ['quiz28', 'quiz', '28', displayedChallengeProgress.counts.quiz, 28, null],
                ['referral20', 'referral', '20', displayedChallengeProgress.counts.referral, 20, null],
                ['message28', 'message', '28', displayedChallengeProgress.counts.message, 28, null],
                ['ai50', 'ai', '50', displayedChallengeProgress.counts.ai, 50, null],
                ['annotations50', 'annotations', '50', displayedChallengeProgress.counts.annotations, 50, '/bible'],
                ['plan15', 'plan', '1', displayedChallengeProgress.counts.plan, 1, '/studyPlans'],
                ['chosen_star', 'chosenStar', '7', displayedChallengeProgress.completedConditions, 7, null]
              ].map(([key, progressKey, targetLabel, count, target, route]) => {
                const badge = challengeBadgeStrings[key] || {};
                return (
                  <div className={`${styles.challengeBadgeTile} ${displayedChallengeProgress[progressKey] ? styles.challengeBadgeComplete : ''}`} key={key}>
                    <div className={styles.challengeBadgeIcon}>✦</div>
                    <div className={styles.challengeBadgeContent}>
                      <strong>{badge.name || key}</strong>
                      <p>{badge.desc}</p>
                      <span>{challengeUser && displayedChallengeProgress[progressKey] ? '✓ مكتمل' : `${formatNumber(Math.min(count, target))}/${formatNumber(targetLabel)}`}</span>
                      {challengeUser && (route || key === 'referral20') && (
                        <button
                          type="button"
                          onClick={() => key === 'referral20' ? handleInviteFriend() : router.push(route)}
                        >
                          {badge.action || 'افتح المهمة'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>
          </div>

          {!challengeUser && (
            <div className={styles.challengeLoginPrompt}>
              <Lock size={24} aria-hidden="true" />
              <h2>{nativityStrings.challenge_login_title}</h2>
              <p>{nativityStrings.challenge_login_description}</p>
              <button type="button" onClick={() => router.push('/login')}>
                {nativityStrings.challenge_login_action}
              </button>
            </div>
          )}
        </section>
      )}

      {/* رأس قسم الأيام */}
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitle}>
          <Calendar size={20} color="#f59e0b" />
          <span>{t('grid_title')}</span>
        </div>
        {currentDecemberDay > 0 ? (
          <button
            onClick={() => {
              const todayItem = adventData.days.find(d => d.day === currentDecemberDay) || adventData.days[0];
              setSelectedDay(todayItem);
            }}
            className={styles.secondaryBtn}
            style={{ padding: '6px 14px', fontSize: '12px' }}
          >
            <Star size={14} color="#f59e0b" />
            <span>{t('today_reflection', { day: formatNumber(currentDecemberDay) })}</span>
          </button>
        ) : (
          <div className={styles.heroBadge} style={{ margin: 0, padding: '4px 12px', fontSize: '11px' }}>
            <Clock size={12} />
            <span>{t('starts_dec1')}</span>
          </div>
        )}
      </div>

      {/* شبكة الـ 31 يوماً */}
      <div className={styles.daysGrid}>
        {adventData.days.map((item) => {
          const localized = getLocalizedDay(item);
          const isCompleted = completedDays.includes(item.day);
          const isToday = currentDecemberDay > 0 && item.day === currentDecemberDay;
          const isUnlocked = TEMPORARY_UNLOCK_ALL_FOR_TESTING || (currentDecemberDay > 0 && (item.day <= currentDecemberDay || isCompleted));

          return (
            <div
              key={item.day}
              className={`${styles.dayTile} ${isCompleted ? styles.dayCompleted : ''} ${isToday ? styles.dayToday : ''} ${!isUnlocked ? styles.dayLocked : ''}`}
              onClick={() => handleDayClick(item)}
              role="button"
              tabIndex={0}
              aria-label={t('aria_day', { day: formatNumber(item.day), title: localized.title })}
            >
              <div className={styles.dayNumber}>{formatNumber(item.day)}</div>
              <div className={styles.dayDate}>{formatDayDate(item.day)}</div>
              <div className={styles.dayThemeBadge}>{localized.theme}</div>

              <div className={styles.dayStatusIcon}>
                {isCompleted ? (
                  <CheckCircle2 size={18} color="#10b981" />
                ) : isToday ? (
                  <Star size={18} color="#fbbf24" fill="#fbbf24" />
                ) : isUnlocked ? (
                  <BookOpen size={16} color="var(--color-text-secondary)" />
                ) : (
                  <Lock size={16} color="var(--color-text-muted)" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* نافذة تفاصيل وقراءة اليوم (Modal) */}
      {selectedDay && (() => {
        const localized = getLocalizedDay(selectedDay);
        return (
        <div className={styles.modalOverlay} onClick={() => setSelectedDay(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <div className={styles.modalDayMeta}>
                  <Sparkles size={16} />
                  <span>{formatDayDate(selectedDay.day)} • {localized.theme}</span>
                </div>
                <h2 className={styles.modalTitle}>{localized.title}</h2>
              </div>
              <button className={styles.modalCloseBtn} onClick={() => setSelectedDay(null)} aria-label={t('close_label')}>
                <X size={20} />
              </button>
            </div>

            <div
              className={styles.verseBox}
              onClick={() => openBiblePassage(selectedDay)}
              role="button"
              tabIndex={0}
              style={{ cursor: 'pointer' }}
              title={t('verse_hint')}
            >
              <div className={styles.verseLabel}>
                <BookOpen size={16} />
                <span>{t('reading_ref', { ref: localized.reference })}</span>
                <span style={{ fontSize: '11px', opacity: 0.9, marginInlineStart: 'auto', display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b' }}>
                  <span>{t('read_passage')}</span>
                  <ExternalLink size={12} />
                </span>
              </div>
              <p className={styles.verseText}>{selectedBibleVerse || localized.keyVerse}</p>
            </div>

            {selectedDay.source && (
              <div className={styles.sourceTag}>
                <BookMarked size={14} />
                <span>{t('source_ref', { source: localized.source || selectedDay.source })}</span>
              </div>
            )}

            <div className={styles.devotionalBox}>
              <div className={styles.sectionSubtitle}>
                <Heart size={16} color="#ef4444" />
                <span>{t('reflection_title')}</span>
              </div>
              <p className={styles.devotionalText}>{localized.devotional}</p>
            </div>

            <div className={styles.prayerBox}>
              <div className={styles.sectionSubtitle}>
                <Flame size={16} color="#f59e0b" />
                <span>{t('prayer_title')}</span>
              </div>
              <p className={styles.prayerText}>«{localized.prayer}»</p>
            </div>

            <div className={styles.modalActions}>
              <button
                className={`${styles.completeBtn} ${completedDays.includes(selectedDay.day) ? styles.completedSuccessBtn : ''}`}
                onClick={() => toggleCompleteDay(selectedDay.day)}
              >
                {completedDays.includes(selectedDay.day) ? (
                  <><Check size={18} /><span>{t('completed_success')}</span></>
                ) : (
                  <><CheckCircle2 size={18} /><span>{t('mark_completed')}</span></>
                )}
              </button>

              <div className={styles.secondaryRow}>
                <button type="button" className={styles.secondaryBtn} onClick={() => handleShareDay(selectedDay)}>
                  <Share2 size={16} /><span>{t('share_thought')}</span>
                </button>
                <button type="button" className={styles.secondaryBtn} onClick={() => openBiblePassage(selectedDay)}>
                  <BookOpen size={16} /><span>{t('open_book', { book: localizedBibleBook(selectedDay), chapter: formatNumber(selectedDay.chapter) })}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
