// Arabic letters need to remain in a single shaping run. Wrapping individual
// graphemes in inline-blocks prevents contextual forms from joining correctly.
// Arabic spacing is applied through CSS word-spacing instead.
export const renderArabicText = (text) => text;
