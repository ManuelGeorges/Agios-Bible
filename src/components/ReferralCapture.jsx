'use client';

import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { savePendingReferral } from '../lib/referrals';

const extractReferralCode = (url) => {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const pathMatch = parsed.pathname.match(/^\/invite\/([^/?]+)/);
    const queryCode = parsed.searchParams.get('ref');
    return decodeURIComponent(pathMatch?.[1] || queryCode || '').trim().toUpperCase() || null;
  } catch {
    return null;
  }
};

export default function ReferralCapture() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const code = extractReferralCode(window.location.href);
      if (code) savePendingReferral(code);
    }

    let removeListener = null;

    if (Capacitor.isNativePlatform()) {
      App.getLaunchUrl().then((result) => {
        const code = extractReferralCode(result?.url);
        if (code) savePendingReferral(code);
      });

      App.addListener('appUrlOpen', ({ url }) => {
        const code = extractReferralCode(url);
        if (code) savePendingReferral(code);
      }).then((listener) => {
        removeListener = () => listener.remove();
      });
    }

    return () => {
      if (removeListener) removeListener();
    };
  }, []);

  return null;
}
