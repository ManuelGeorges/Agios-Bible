import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';
import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  query,
  runTransaction,
  setDoc,
  where
} from 'firebase/firestore';
import { db } from './firebase';

const PENDING_REF_KEY = 'agios_pending_referral';
const REFERRAL_CLICK_ID_KEY = 'agios_referral_click_id';

export const getShareAppUrl = (code) => {
  if (!code) return 'https://www.agiosbible.com/';
  return `https://www.agiosbible.com/invite/${encodeURIComponent(code)}`;
};

export const savePendingReferral = async (code) => {
  if (!code) return;
  const cleanCode = String(code).trim().toUpperCase();
  if (!cleanCode) return;

  try {
    await Preferences.set({ key: PENDING_REF_KEY, value: cleanCode });
  } catch {}

  if (typeof window !== 'undefined') {
    localStorage.setItem(PENDING_REF_KEY, cleanCode);
  }
};

export const getPendingReferral = async () => {
  try {
    const { value } = await Preferences.get({ key: PENDING_REF_KEY });
    if (value) return value;
  } catch {}

  if (typeof window !== 'undefined') {
    return localStorage.getItem(PENDING_REF_KEY);
  }
  return null;
};

export const clearPendingReferral = async () => {
  try {
    await Preferences.remove({ key: PENDING_REF_KEY });
  } catch {}
  if (typeof window !== 'undefined') {
    localStorage.removeItem(PENDING_REF_KEY);
  }
};

export const createReferralCode = (uid) => {
  if (!uid) return null;
  return `AGIOS-${uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8).toUpperCase()}`;
};

export const ensureReferralCode = async (user) => {
  if (!db || !user) return null;
  const code = createReferralCode(user.uid);

  try {
    await setDoc(doc(db, 'users', user.uid), {
      referralCode: code,
      inviteBadgeEarned: false
    }, { merge: true });
  } catch (error) {
    console.error('Referral code setup failed:', error);
  }

  return code;
};

export const bindPendingReferral = async (user) => {
  if (!db || !user) return null;

  const pendingCode = await getPendingReferral();
  if (!pendingCode) return null;

  const ownCode = createReferralCode(user.uid);
  if (pendingCode === ownCode) {
    await clearPendingReferral();
    return null;
  }

  const inviters = await getDocs(query(
    collection(db, 'users'),
    where('referralCode', '==', pendingCode),
    limit(1)
  )).catch(() => null);

  if (!inviters || inviters.empty) return null;

  const inviter = inviters.docs[0];
  const inviteeRef = doc(db, 'users', user.uid);
  const inviterRef = doc(db, 'users', inviter.id);
  const referralRef = doc(db, 'referrals', user.uid);

  try {
    await runTransaction(db, async (transaction) => {
      const existing = await transaction.get(referralRef);
      if (existing.exists()) return;

      transaction.set(referralRef, {
        inviterUid: inviter.id,
        inviterCode: pendingCode,
        inviteeUid: user.uid,
        status: 'registered',
        platform: Capacitor.getPlatform(),
        createdAt: new Date().toISOString()
      });

      // ملاحظة: تم إزالة زيادة invitedCount من هنا لأنها تُحسب بالفعل عند فتح الرابط (countReferralStoreClick)
      // لضمان عدم الحساب مرتين لنفس الشخص.
      transaction.update(inviterRef, {
        [`registeredInvitedUsers.${user.uid}`]: new Date().toISOString()
      });

      transaction.update(inviteeRef, {
        invitedByCode: pendingCode,
        invitedByUid: inviter.id
      });
    });

    await clearPendingReferral();
    return pendingCode;
  } catch (error) {
    console.error('Referral binding failed:', error);
    return null;
  }
};

const getReferralClickId = () => {
  if (typeof window === 'undefined') return `ref-${Date.now()}`;

  let clickId = localStorage.getItem(REFERRAL_CLICK_ID_KEY);
  if (!clickId) {
    clickId = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(REFERRAL_CLICK_ID_KEY, clickId);
  }
  return clickId;
};

export const countReferralStoreClick = async (code) => {
  if (!db || !code) return false;

  const cleanCode = String(code).trim().toUpperCase();
  if (!cleanCode) return false;

  const inviters = await getDocs(query(
    collection(db, 'users'),
    where('referralCode', '==', cleanCode),
    limit(1)
  )).catch(() => null);

  if (!inviters || inviters.empty) return false;

  const inviter = inviters.docs[0];
  const clickId = getReferralClickId();
  const clickRef = doc(db, 'referral_clicks', `${cleanCode}_${clickId}`);
  const inviterRef = doc(db, 'users', inviter.id);

  try {
    await runTransaction(db, async (transaction) => {
      const existing = await transaction.get(clickRef);
      if (existing.exists()) return;

      transaction.set(clickRef, {
        inviterUid: inviter.id,
        inviterCode: cleanCode,
        deviceClickId: clickId,
        platform: typeof navigator !== 'undefined'
          ? (/iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'ios' : /Android/i.test(navigator.userAgent) ? 'android' : 'web')
          : 'web',
        createdAt: new Date().toISOString()
      });

      transaction.update(inviterRef, {
        invitedCount: increment(1)
      });
    });
    return true;
  } catch (error) {
    console.error('Referral store click tracking failed:', error);
    return false;
  }
};
