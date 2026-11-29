"use client";
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, collection, getCountFromServer, deleteField, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { useBadge } from '../app/context/BadgeContext';
import { getCairoDate, getCairoDateInfo, getCairoIsoString } from '../lib/dateUtils';
import { Device } from '@capacitor/device';
import { Capacitor } from '@capacitor/core';
import studyPlansData from '../app/studyPlans/studyPlansData.json';
import allBookNames from '../app/data/bookNames.json';
import { getPlanProgress } from '../lib/studyPlanProgress';
import { getCompletedSeasonBadgeIds } from '../lib/christmasChallenge';

const staticPlans = studyPlansData.plans;

export default function StatsWatcher() {
  const pathname = usePathname();
  const isInitialMount = useRef(true);
  const { triggerBadgeUnlock } = useBadge();

  const checkConsistencyBadges = (streak) => {
    const badges = [];
    if (streak >= 365) badges.push('streak_365');
    if (streak >= 180) badges.push('streak_180');
    if (streak >= 90) badges.push('streak_90');
    if (streak >= 60) badges.push('streak_60');
    if (streak >= 30) badges.push('streak_30');
    if (streak >= 15) badges.push('streak_15');
    if (streak >= 7) badges.push('streak_7');
    if (streak >= 3) badges.push('streak_3');
    return badges;
  };

  const checkPlanStreakBadges = (totalDays) => {
    const badges = [];
    if (totalDays >= 365) badges.push('plan_streak_365');
    if (totalDays >= 180) badges.push('plan_streak_180');
    if (totalDays >= 90) badges.push('plan_streak_90');
    if (totalDays >= 60) badges.push('plan_streak_60');
    if (totalDays >= 30) badges.push('plan_streak_30');
    if (totalDays >= 14) badges.push('plan_streak_14');
    if (totalDays >= 7) badges.push('plan_streak_7');
    if (totalDays >= 3) badges.push('plan_streak_3');
    if (totalDays >= 1) badges.push('plan_streak_1');
    return badges;
  };

  const checkPlanAchievementBadges = (finishedCount, startedCount) => {
    const badges = [];
    if (startedCount >= 1) badges.push('plan_start_1');
    if (finishedCount >= 1) badges.push('plan_finish_1');
    if (finishedCount >= 3) badges.push('plan_finish_3');
    if (finishedCount >= 5) badges.push('plan_finish_5');
    if (finishedCount >= 10) badges.push('plan_finish_10');
    if (finishedCount >= 20) badges.push('plan_finish_20');
    return badges;
  };

  const checkReferralBadges = (invitedCount) => {
    const badges = [];
    if (invitedCount >= 100) badges.push('referral_100');
    if (invitedCount >= 50) badges.push('referral_50');
    if (invitedCount >= 20) badges.push('referral_20');
    if (invitedCount >= 10) badges.push('referral_10');
    if (invitedCount >= 5) badges.push('referral_5');
    if (invitedCount >= 1) badges.push('referral_1');
    return badges;
  };

  const unlockBadge = async (badgeId, userData = null) => {
    if (!auth.currentUser) return;
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      const currentBadges = userData?.badges || (await getDoc(userRef)).data()?.badges || [];

      if (!currentBadges.includes(badgeId)) {
        await updateDoc(userRef, { badges: arrayUnion(badgeId) });
        triggerBadgeUnlock(badgeId);
        return true;
      }
    } catch (e) { console.error(e); }
    return false;
  };

  const syncUserData = async (user) => {
    const userRef = doc(db, "users", user.uid);
    try {
      const docSnap = await getDoc(userRef);
      const today = getCairoDate();
      const cairoInfo = getCairoDateInfo();

      let deviceInfo = {};
      if (Capacitor.isNativePlatform()) {
        try {
          const info = await Device.getInfo();
          deviceInfo = {
            deviceModel: info.model,
            deviceManufacturer: info.manufacturer,
            deviceOS: info.operatingSystem,
            deviceOSVersion: info.osVersion,
            platform: Capacitor.getPlatform()
          };
        } catch (e) { console.error("Device Info Error:", e); }
      }

      if (!docSnap.exists()) {
        const coll = collection(db, "users");
        const snapshot = await getCountFromServer(coll);
        const userNumber = snapshot.data().count;
        let loyaltyBadges = [];
        if (userNumber <= 20) loyaltyBadges.push('agios_pioneer');
        if (userNumber <= 100) loyaltyBadges.push('agios_legend');
        if (userNumber <= 1000) loyaltyBadges.push('agios_og');

        await setDoc(userRef, {
            email: user.email,
            displayName: user.displayName,
            totalPoints: 10,
            streak: 1,
            lastActiveDate: today,
            badges: loyaltyBadges,
            createdAt: getCairoIsoString(),
            ...deviceInfo
        }, { merge: true });

        loyaltyBadges.forEach(id => triggerBadgeUnlock(id));
      } else {
        let data = docSnap.data();
        const updates = { ...deviceInfo };

        // تحويل البيانات القديمة إذا وجدت
        if (data.stats) {
          const legacy = data.stats;
          updates.totalPoints = data.totalPoints || legacy.total_points || 0;
          updates.badges = data.badges || legacy.unlocked_badges || [];
          updates.streak = data.streak || legacy.current_streak || 0;
          updates.lastActiveDate = data.lastActiveDate || legacy.last_active_date || today;
          updates.stats = deleteField();
        }

        if (Object.keys(updates).length > 0) {
            await updateDoc(userRef, updates);
        }

        // تم نقل منطق زيادة الستريك إلى UserTracker.js لمنع التضارب
        // هنا نقوم فقط بفحص الأوسمة بناءً على الستريك الحالي
        const currentStreak = data.streak || 0;
        const consistencyBadges = checkConsistencyBadges(currentStreak);
        const currentBadges = data.badges || [];
        for (const id of consistencyBadges) {
          if (!currentBadges.includes(id)) {
              await unlockBadge(id, data);
          }
        }

        // فحص أوسمة الخطط الدراسية
        const completedPlans = data.completedPlans || {};
        const customPlans = data.customPlans || {};
        const allPlans = { ...completedPlans, ...customPlans };

        let totalPlanDays = 0;
        let finishedCount = 0;
        let startedCount = 0;

        Object.entries(allPlans).forEach(([planId, plan]) => {
          const basePlan = plan.readings ? plan : staticPlans.find(item => String(item.id) === String(plan.id || planId));
          const progress = getPlanProgress({ ...basePlan, ...plan }, data.completedChapters || {}, allBookNames);
          totalPlanDays += progress.daysDone;
          if (progress.daysDone > 0) startedCount++;
          if (progress.percent === 100) finishedCount++;
        });

        const planStreakBadges = checkPlanStreakBadges(totalPlanDays);
        const planAchievementBadges = checkPlanAchievementBadges(finishedCount, startedCount);
        // أوسمة الدعوات بناءً على العداد الفعلي
        const referralBadges = checkReferralBadges(data.invitedCount || 0);
        for (const id of referralBadges) {
          if (!currentBadges.includes(id)) {
            await unlockBadge(id, data);
          }
        }

        // أوسمة الوقت
        const hours = cairoInfo.hour;
        const minutes = cairoInfo.minute;
        if (hours < 7) await unlockBadge('early_bird', data);
        if (hours >= 0 && hours < 3) await unlockBadge('night_owl', data);
        if (hours === 3 && minutes === 0) await unlockBadge('ghost_user', data);

        // Christmas Challenge Badge Logic
        // AI: نأخذ القيمة المُخزَّنة في Firestore (من increment) كمصدر رئيسي،
        // ونحسب أيضاً من pointsHistory احتياطياً ونحتفظ بالأعلى
        const aiUseCountFromHistory = (data.pointsHistory || []).filter(
          item => item.activity === 'verseAnalysis' || item.activity === 'semanticSearch' || item.activity === 'aiStudyPlan'
        ).length;
        const aiUsesFromFirestore = data.christmas26?.aiUses || 0;
        const finalAiUses = Math.max(aiUsesFromFirestore, aiUseCountFromHistory);

        // خطط الدراسة المكتملة ≥ 15 يوماً
        const planData = { ...(data.completedPlans || {}), ...(data.customPlans || {}) };
        const hasCompleted15DayPlan = data.christmas26?.completedPlan15 === true || Object.values(planData).some(plan => {
          const percentage = Number(plan.completionPercentage || plan.progress || 0);
          const completedDaysCount = plan.completedDays
            ? Object.keys(plan.completedDays).filter(key => plan.completedDays[key]).length
            : 0;
          const duration = Math.max(completedDaysCount, plan.duration || plan.totalDays || plan.days?.length || 0);
          return duration >= 15 && (percentage >= 100 || plan.completed === true);
        });

        // بناء challengeData المدمج مع الإصلاحات
        const challengeData = {
          ...data,
          // ندمج invitedCount مع registeredInvitedUsers حتى تعمل دالة getChristmasChallengeProgress بشكل صحيح
          invitedCount: Math.max(
            data.invitedCount || 0,
            Object.keys(data.registeredInvitedUsers || {}).length
          ),
          christmas26: {
            ...(data.christmas26 || {}),
            aiUses: finalAiUses,
            completedPlan15: hasCompleted15DayPlan
          }
        };

        // نحفظ التحديثات في Firestore فقط إذا تغيّر شيء
        const updatedChristmas26 = challengeData.christmas26;
        const needsUpdate =
          updatedChristmas26.aiUses !== aiUsesFromFirestore ||
          updatedChristmas26.completedPlan15 !== data.christmas26?.completedPlan15;
        if (needsUpdate) {
          await updateDoc(userRef, { christmas26: updatedChristmas26 });
        }

        // أوسمة الموسم
        const seasonBadgeIds = getCompletedSeasonBadgeIds(challengeData);
        for (const id of seasonBadgeIds) {
          if (!currentBadges.includes(id)) {
            await unlockBadge(id, challengeData);
          }
        }
      }
    } catch (error) { console.error("StatsWatcher Sync Error:", error); }
  };

  useEffect(() => {
    let unsubscribeProfile = () => {};

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribeProfile();

      if (user && isInitialMount.current) {
        syncUserData(user);
        isInitialMount.current = false;
      }

      if (user) {
        unsubscribeProfile = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
          if (!snapshot.exists()) return;
          const data = snapshot.data();
          const currentBadges = data.badges || [];
          const referralBadges = checkReferralBadges(data.invitedCount || 0);

          referralBadges.forEach((badgeId) => {
            if (!currentBadges.includes(badgeId)) {
              unlockBadge(badgeId, data);
            }
          });
        });
      }
    });

    return () => {
      unsubscribeProfile();
      unsubscribe();
    };
  }, [triggerBadgeUnlock]);

  return null;
}
