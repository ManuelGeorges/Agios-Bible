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

const isWithinChallenge = (dateKey) => dateKey >= CHRISTMAS_CHALLENGE_START && dateKey <= CHRISTMAS_CHALLENGE_END;

export const updateChristmasChallengeDay = async (user, type, dateKey) => {
  if (!db || !user || !isWithinChallenge(dateKey)) return null;

  const userRef = doc(db, 'users', user.uid);
  const fieldMap = {
    login: 'christmas26.loginDays',
    quiz: 'christmas26.correctQuizDays',
    message: 'christmas26.dailyMessageDays',
    ai: 'christmas26.aiUses',
    annotations: 'christmas26.annotatedVerses'
  };

  try {
    if (type === 'ai') {
      await updateDoc(userRef, { 'christmas26.aiUses': increment(1) });
    } else if (type === 'annotations') {
      await updateDoc(userRef, { 'christmas26.annotatedVerseKeys': arrayUnion(dateKey) });
    } else {
      await setDoc(userRef, {
        christmas26: {
          [type === 'login' ? 'loginDays' : type === 'quiz' ? 'correctQuizDays' : 'dailyMessageDays']: {
            [dateKey]: true
          }
        }
      }, { merge: true });
    }
    return await getDoc(userRef);
  } catch (error) {
    console.error('Christmas challenge update failed:', error);
    return null;
  }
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
  if (!db || !user) return;
  // تأكد أننا داخل فترة التحدي فقط (إذا تم تمرير dateKey)
  if (dateKey && !isWithinChallenge(dateKey)) return;
  try {
    await updateDoc(doc(db, 'users', user.uid), { 'christmas26.aiUses': increment(1) });
  } catch (error) {
    console.error('Christmas AI challenge update failed:', error);
  }
};

export const markChristmasVerseAnnotation = async (user, verseKey) => {
  if (!db || !user || !verseKey) return;
  try {
    await updateDoc(doc(db, 'users', user.uid), { 'christmas26.annotatedVerseKeys': arrayUnion(verseKey) });
  } catch (error) {
    console.error('Christmas annotation challenge update failed:', error);
  }
};

export const getChristmasChallengeProgress = (data = {}) => {
  const challenge = data.christmas26 || {};
  const loginCount = Object.keys(challenge.loginDays || {}).length;
  const quizCount = Object.keys(challenge.correctQuizDays || {}).length;
  const messageCount = Object.keys(challenge.dailyMessageDays || {}).length;

  // الإحالات: نستخدم registeredInvitedUsers أو invitedCount (أيهما أعلى)
  const referralFromMap = Object.keys(data.registeredInvitedUsers || {}).length;
  const referralFromCount = data.invitedCount || 0;
  const referralCount = Math.max(referralFromMap, referralFromCount);

  // استخدامات AI: من christmas26.aiUses (المصدر الرئيسي المُخزَّن بـ increment)
  const aiCount = challenge.aiUses || 0;

  // التعليقات: من christmas26.annotatedVerseKeys (مصفوفة المفاتيح الفريدة)
  const annotationCount = Array.isArray(challenge.annotatedVerseKeys)
    ? challenge.annotatedVerseKeys.length
    : 0;

  // خطط الدراسة: نتحقق من الحقل المُخزَّن أولاً، ثم نعيد الحساب من البيانات الكاملة
  const hasCompletedPlan15Stored = challenge.completedPlan15 === true;
  const plans = { ...(data.completedPlans || {}), ...(data.customPlans || {}) };
  const hasCompletedPlan15Computed = Object.values(plans).some((plan) => {
    const completedDaysCount = plan.completedDays
      ? Object.keys(plan.completedDays).filter((key) => plan.completedDays[key]).length
      : 0;
    const duration = Math.max(
      completedDaysCount,
      plan.duration || plan.totalDays || plan.days?.length || 0
    );
    const percentage = Number(plan.completionPercentage || plan.progress || 0);
    return duration >= 15 && (percentage >= 100 || plan.completed === true);
  });
  const hasCompletedPlan = hasCompletedPlan15Stored || hasCompletedPlan15Computed;

  const loginDone     = loginCount >= 28;
  const quizDone      = quizCount >= 28;
  const referralDone  = referralCount >= 20;
  const messageDone   = messageCount >= 28;
  const aiDone        = aiCount >= 50;
  const annotationsDone = annotationCount >= 50;

  const completedConditions = [loginDone, quizDone, referralDone, messageDone, aiDone, annotationsDone, hasCompletedPlan].filter(Boolean).length;

  return {
    login: loginDone,
    quiz: quizDone,
    referral: referralDone,
    message: messageDone,
    ai: aiDone,
    annotations: annotationsDone,
    plan: hasCompletedPlan,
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
  // وسام النجمة المختارة يُمنح فقط عند إكمال الـ 7 شروط
  if (progress.chosenStar) ids.push(CHOSEN_STAR_BADGES.chosen);
  return ids;
};
