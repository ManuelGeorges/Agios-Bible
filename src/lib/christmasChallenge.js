import { doc, getDoc, setDoc, updateDoc, arrayUnion, increment } from 'firebase/firestore';
import { db } from './firebase';

export const CHRISTMAS_CHALLENGE_START = '2026-12-01';
export const CHRISTMAS_CHALLENGE_END = '2026-12-31';

export const CHOSEN_STAR_BADGES = {
  login: 'christmas26_login28',
  quiz: 'christmas26_quiz28',
  referral: 'christmas26_referral20',
  message: 'christmas26_message28',
  ai: 'christmas26_ai50',
  annotations: 'christmas26_annotations50',
  plan: 'christmas26_plan15',
  chosen: 'christmas26_chosen_star'
};

// التأكد أن التاريخ يقع داخل ديسمبر 2026
export const isWithinChallenge = (dateKey) => {
  if (!dateKey) return false;
  const d = dateKey.split('T')[0]; // للتعامل مع صيغة ISO أو YYYY-MM-DD
  return d >= CHRISTMAS_CHALLENGE_START && d <= CHRISTMAS_CHALLENGE_END;
};

const countChallengeDays = (days = {}) =>
  Object.entries(days || {}).filter(([date, completed]) => completed && isWithinChallenge(date)).length;

const hasCompletedChallengePlan = (plan) => {
  const completedDays = plan.completedDays || {};
  const completedInChallenge = Object.entries(completedDays).some(([day, value]) => {
    const completedAt = typeof value === 'string'
      ? value
      : value && typeof value === 'object'
        ? value.dateCompleted
        : day;
    return isWithinChallenge(completedAt);
  });
  const completedDaysCount = Object.values(completedDays).filter(Boolean).length;
  const duration = Math.max(
    completedDaysCount,
    plan.duration || plan.totalDays || plan.days?.length || 0
  );
  const percentage = Number(plan.completionPercentage || plan.progress || 0);

  return duration >= 15 &&
    (percentage >= 100 || plan.completed === true) &&
    completedInChallenge;
};

export const markChristmasChallengeDay = async (user, type, dateKey) => {
  if (!db || !user || !isWithinChallenge(dateKey)) return;
  const field = type === 'login' ? 'loginDays' : type === 'quiz' ? 'correctQuizDays' : 'dailyMessageDays';
  try {
    await updateDoc(doc(db, 'users', user.uid), { [`christmas26.${field}.${dateKey}`]: true });
  } catch (error) {
    console.error('Christmas challenge day update failed:', error);
  }
};

export const incrementChristmasChallengeAI = async (user, dateKey) => {
  if (!db || !user || !isWithinChallenge(dateKey)) return;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      [`christmas26.aiUseDays.${dateKey}`]: increment(1)
    });
  } catch (error) {
    console.error('Christmas AI challenge update failed:', error);
  }
};

export const markChristmasVerseAnnotation = async (user, verseKey, dateKey) => {
  if (!db || !user || !verseKey || !isWithinChallenge(dateKey)) return;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      'christmas26.annotationEvents': arrayUnion({ verseKey, dateKey })
    });
  } catch (error) {
    console.error('Christmas annotation challenge update failed:', error);
  }
};

export const getChristmasChallengeProgress = (data = {}) => {
  const challenge = data.christmas26 || {};

  // 1. المواظبة
  const loginCount = countChallengeDays(challenge.loginDays);

  // 2. الأسئلة
  const quizCount = countChallengeDays(challenge.correctQuizDays);

  // 3. الرسالة اليومية
  const messageCount = countChallengeDays(challenge.dailyMessageDays);

  // 4. الإحالات: تصفية الإحالات لتكون في ديسمبر 2026 فقط
  const referralsMap = data.registeredInvitedUsers || {};
  const referralCount = Object.values(referralsMap).filter(dateStr => isWithinChallenge(dateStr)).length;

  // 5. الذكاء الاصطناعي
  const aiCount = Object.entries(challenge.aiUseDays || {})
    .filter(([date]) => isWithinChallenge(date))
    .reduce((total, [, count]) => total + (Number(count) || 0), 0);

  // 6. التأملات
  const annotatedVerses = new Set(
    (Array.isArray(challenge.annotationEvents) ? challenge.annotationEvents : [])
      .filter(event => event?.verseKey && isWithinChallenge(event.dateKey))
      .map(event => event.verseKey)
  );
  const highlightedVerses = data.favorites?.verses || {};
  Object.entries(highlightedVerses).forEach(([verseKey, verse]) => {
    if (
      verse?.note &&
      isWithinChallenge(verse.dateAdded) &&
      isWithinChallenge(verse.noteDate)
    ) {
      annotatedVerses.add(verseKey);
    }
  });
  const annotationCount = annotatedVerses.size;

  // 7. خطط الدراسة: يجب أن تكون الخطة 15 يوم فأكثر وتم إكمالها أو العمل عليها في ديسمبر
  const plans = { ...(data.completedPlans || {}), ...(data.customPlans || {}) };
  const hasCompletedPlan = Object.values(plans).some(plan => plan && hasCompletedChallengePlan(plan));

  const results = {
    login: loginCount >= 28,
    quiz: quizCount >= 28,
    referral: referralCount >= 20,
    message: messageCount >= 28,
    ai: aiCount >= 50,
    annotations: annotationCount >= 50,
    plan: hasCompletedPlan,
  };

  const completedConditions = Object.values(results).filter(Boolean).length;

  return {
    ...results,
    chosenStar: completedConditions === 7,
    completedConditions,
    counts: {
      login: loginCount,
      quiz: quizCount,
      referral: referralCount,
      message: messageCount,
      ai: aiCount,
      annotations: annotationCount,
      plan: hasCompletedPlan ? 1 : 0
    }
  };
};

export const getCompletedSeasonBadgeIds = (data = {}) => {
  const progress = getChristmasChallengeProgress(data);
  const ids = [];
  if (progress.login) ids.push(CHOSEN_STAR_BADGES.login);
  if (progress.quiz) ids.push(CHOSEN_STAR_BADGES.quiz);
  if (progress.referral) ids.push(CHOSEN_STAR_BADGES.referral);
  if (progress.message) ids.push(CHOSEN_STAR_BADGES.message);
  if (progress.ai) ids.push(CHOSEN_STAR_BADGES.ai);
  if (progress.annotations) ids.push(CHOSEN_STAR_BADGES.annotations);
  if (progress.plan) ids.push(CHOSEN_STAR_BADGES.plan);
  if (progress.chosenStar) ids.push(CHOSEN_STAR_BADGES.chosen);
  return ids;
};