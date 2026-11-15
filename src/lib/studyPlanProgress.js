const normalizeDigits = (value) => String(value ?? '').replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));

const normalizeBookName = (value) => String(value ?? '')
  .replace(/[أإآ]/g, 'ا')
  .replace(/ة/g, 'ه')
  .replace(/[ىي]/g, 'ي')
  .replace(/[\u064B-\u065F\u0670]/g, '')
  .replace(/\s+/g, '')
  .toLowerCase();

export const isPlanDayMarkedComplete = (dayStatus) =>
  dayStatus === true || dayStatus?.isCompleted === true;

const getBookLists = (bookNames) => {
  if (Array.isArray(bookNames)) return [bookNames];
  if (!bookNames || typeof bookNames !== 'object') return [];
  return Object.values(bookNames).filter(Array.isArray);
};

const findBookIndex = (bookPart, bookNames) => {
  const normalized = normalizeBookName(bookPart);
  for (const list of getBookLists(bookNames)) {
    const index = list.findIndex(book => {
      const name = typeof book === 'string' ? book : book?.name;
      const id = typeof book === 'object' ? book?.book_id : null;
      return normalizeBookName(name) === normalized || String(id ?? '').toLowerCase() === bookPart.toLowerCase();
    });
    if (index !== -1) return index;
  }
  return -1;
};

export const isPlanReadingCompleted = (reading, completedChapters = {}, bookNames = []) => {
  if (!reading || !completedChapters) return false;
  const text = String(reading).trim();
  const match = text.match(/^(.+?)\s+([\d٠-٩]+(?:\s*[-,]\s*[\d٠-٩]+)*(?::.*)?)$/);
  if (!match) return false;

  const bookIndex = findBookIndex(match[1], bookNames);
  if (bookIndex === -1) return false;

  const chapterPart = normalizeDigits(match[2].split(':', 1)[0]).replace(/\s+/g, '');
  const chapters = chapterPart.split(',').flatMap(part => {
    const range = part.split('-').map(Number);
    if (range.some(number => !Number.isInteger(number) || number < 1)) return [];
    if (range.length === 1) return range;
    if (range.length !== 2 || range[1] < range[0]) return [];
    return Array.from({ length: range[1] - range[0] + 1 }, (_, index) => range[0] + index);
  });

  return chapters.length > 0 && chapters.every(chapter =>
    completedChapters[`${bookIndex}-${chapter - 1}`] === true
  );
};

export const getPlanReadingItems = (reading) => {
  const items = reading?.books ?? reading?.chapters ?? reading?.content ?? reading?.items ?? [];
  return Array.isArray(items) ? items : (typeof items === 'string' ? [items] : []);
};

export const getPlanProgress = (plan, completedChapters = {}, bookNames = []) => {
  const readings = Array.isArray(plan?.readings) ? plan.readings : [];
  const completedDays = plan?.completedDays || {};
  const totalDays = readings.length;
  const daysDone = readings.filter(reading => {
    if (isPlanDayMarkedComplete(completedDays[reading.day])) return true;
    const items = getPlanReadingItems(reading);
    return items.length > 0 && items.every(item => isPlanReadingCompleted(item, completedChapters, bookNames));
  }).length;

  return {
    daysDone,
    totalDays,
    percent: totalDays > 0 ? Math.round((daysDone / totalDays) * 100) : 0,
  };
};
