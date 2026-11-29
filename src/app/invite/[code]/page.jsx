'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Capacitor } from '@capacitor/core';
import { savePendingReferral, countReferralStoreClick } from '../../../lib/referrals';

export default function InviteLandingPage() {
  const params = useParams();
  const router = useRouter();
  const [code] = useState(() => String(params?.code || '').trim().toUpperCase());

  useEffect(() => {
    if (!code) {
      router.replace('/');
      return;
    }

    savePendingReferral(code);
    countReferralStoreClick(code);

    const timer = setTimeout(() => {
      if (Capacitor.isNativePlatform()) {
        router.replace('/signup');
        return;
      }

      const userAgent = navigator.userAgent || navigator.vendor || '';
      if (/iPhone|iPad|iPod/i.test(userAgent)) {
        window.location.replace('https://apps.apple.com/us/app/agios-bible-holy-bible/id6773141320');
      } else if (/Android/i.test(userAgent)) {
        window.location.replace('https://play.google.com/store/apps/details?id=com.agios.bible');
      } else {
        router.replace('/signup');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [code, router]);

  return (
    <main style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', padding: '24px', textAlign: 'center' }}>
      <div>
        <h1 style={{ marginBottom: '12px' }}>Agios Bible</h1>
        <p>You have been invited to join Agios Bible.</p>
      </div>
    </main>
  );
}
