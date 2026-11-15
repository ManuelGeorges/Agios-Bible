import { useEffect, useState } from 'react';

const FONT_FAMILIES = {
  Cairo: "'Cairo', sans-serif",
  Amiri: "'Amiri', serif",
  Almarai: "'Almarai', sans-serif",
  Tajawal: "'Tajawal', sans-serif",
  ReemKufi: "'Reem Kufi', sans-serif",
  NotoNaskh: "'Noto Naskh Arabic', serif",
  Scheherazade: "'Scheherazade New', serif",
  ElMessiri: "'El Messiri', sans-serif",
  Lemonada: "'Lemonada', cursive",
  Lalezar: "'Lalezar', system-ui",
  Inter: "'Inter', sans-serif",
  Lora: "'Lora', serif",
  EBGaramond: "'EB Garamond', serif",
  Montserrat: "'Montserrat', sans-serif",
  Playfair: "'Playfair Display', serif",
  Cinzel: "'Cinzel', serif",
  Spectral: "'Spectral', serif"
};

const READING_PALETTES = {
  default: { backgroundColor: 'transparent', color: 'var(--color-text-primary)' },
  warm: { backgroundColor: '#fff9ed', color: '#2d2418' },
  sepia: { backgroundColor: '#f3e7d0', color: '#322719' },
  dark: { backgroundColor: '#121820', color: '#f2f5f8' },
  'high-contrast': { backgroundColor: '#000000', color: '#ffffff' }
};

const readNumber = (key, fallback, min, max) => {
  const value = Number.parseFloat(localStorage.getItem(key) || String(fallback));
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
};

export function useBibleReadingSettings(language) {
  const [settings, setSettings] = useState({
    fontSize: 18,
    fontFamily: language === 'ar' ? FONT_FAMILIES.Cairo : FONT_FAMILIES.Inter,
    fontWeight: 400,
    letterSpacing: 0,
    lineHeight: 1.9,
    readingTheme: 'default'
  });

  useEffect(() => {
    const syncSettings = () => {
      const spacing = readNumber('bibleLetterSpacing', 0, -1, 3);
      const size = readNumber('bibleFontSize', 18, 10, 40);
      const weight = readNumber('bibleFontWeight', 400, 300, 900);
      const lineHeight = readNumber('bibleLineHeight', 1.9, 1.6, 3);
      const theme = localStorage.getItem('bibleReadingTheme') || 'default';
      const savedFont = localStorage.getItem(`bibleFontFamily_${language}`);
      const fontKey = savedFont && FONT_FAMILIES[savedFont]
        ? savedFont
        : language === 'ar' ? 'Cairo' : 'Inter';

      document.documentElement.style.setProperty('--main-font-size', `${size}px`);
      document.documentElement.style.setProperty('--bible-font-size', `${size}px`);
      document.documentElement.style.setProperty('--bible-font-family', FONT_FAMILIES[fontKey]);
      document.documentElement.style.setProperty('--bible-font-weight', String(weight));
      document.documentElement.style.setProperty('--bible-letter-spacing', `${spacing}px`);
      document.documentElement.style.setProperty('--bible-line-height', String(lineHeight));

      setSettings({
        fontSize: size,
        fontFamily: FONT_FAMILIES[fontKey],
        fontWeight: weight,
        letterSpacing: spacing,
        lineHeight,
        readingTheme: Object.hasOwn(READING_PALETTES, theme) ? theme : 'default'
      });
    };

    syncSettings();
    window.addEventListener('storage', syncSettings);
    return () => window.removeEventListener('storage', syncSettings);
  }, [language]);

  const palette = READING_PALETTES[settings.readingTheme] || READING_PALETTES.default;
  const textStyle = {
    fontSize: `${settings.fontSize}px`,
    fontFamily: settings.fontFamily,
    fontWeight: settings.fontWeight,
    lineHeight: settings.lineHeight,
    letterSpacing: language === 'ar' ? 0 : `${settings.letterSpacing}px`,
    wordSpacing: language === 'ar' ? `${settings.letterSpacing}px` : undefined,
    color: palette.color
  };
  const surfaceStyle = {
    backgroundColor: palette.backgroundColor,
    color: palette.color,
    padding: settings.readingTheme === 'default' ? 0 : '12px',
    borderRadius: settings.readingTheme === 'default' ? 0 : '10px'
  };

  return { ...settings, palette, textStyle, surfaceStyle };
}
