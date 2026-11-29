"use client";

import { useEffect, useState, useMemo } from 'react';
import { useTheme } from 'next-themes';
import styles from './ChristmasAtmosphere.module.css';

export default function ChristmasAtmosphere() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 24 snowflakes / sparkling stars with static pre-generated properties
  const snowflakes = useMemo(() => {
    const symbols = ['❄', '❅', '✦', '✧', '•', '⋆'];
    return Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      symbol: symbols[i % symbols.length],
      left: `${(i * 4.1 + (i % 3) * 2.3) % 98}%`,
      size: `${10 + (i % 5) * 3}px`,
      color: i % 4 === 0 ? '#fbbf24' : i % 3 === 0 ? '#fef08a' : '#ffffff',
      duration: `${7 + (i % 7) * 1.8}s`,
      delay: `${(i % 10) * 0.8}s`,
      sway: `${(i % 2 === 0 ? 1 : -1) * (15 + (i % 4) * 8)}px`,
      opacity: 0.35 + (i % 5) * 0.12,
    }));
  }, []);

  if (!mounted || theme !== 'nativity') {
    return null;
  }

  return (
    <div className={styles.container} aria-hidden="true">
      {/* نجمة بيت لحم المتألقة أعلى الصفحة */}
      <div className={styles.bethlehemStar}>
        <svg
          className={styles.starRay}
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* نجمة ثمانية الأطراف ذهبية مع توهج */}
          <path
            d="M12 1L13.8 8.5L21 7.2L15.5 12L21 16.8L13.8 15.5L12 23L10.2 15.5L3 16.8L8.5 12L3 7.2L10.2 8.5L12 1Z"
            fill="url(#starGoldGradient)"
          />
          <circle cx="12" cy="12" r="2.5" fill="#fffdf5" />
          <defs>
            <linearGradient id="starGoldGradient" x1="12" y1="1" x2="12" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fffbeb" />
              <stop offset="0.4" stopColor="#fbbf24" />
              <stop offset="0.8" stopColor="#f59e0b" />
              <stop offset="1" stopColor="#d97706" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* تساقط الثلج والنجوم المتلألئة */}
      {snowflakes.map((flake) => (
        <span
          key={flake.id}
          className={styles.snowflake}
          style={{
            left: flake.left,
            fontSize: flake.size,
            color: flake.color,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            '--sway-x': flake.sway,
            '--snow-opacity': flake.opacity,
          }}
        >
          {flake.symbol}
        </span>
      ))}
    </div>
  );
}
