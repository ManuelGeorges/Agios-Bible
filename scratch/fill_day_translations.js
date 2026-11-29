// Simple placeholder script to fill day-specific translations in decemberAdvent.json
// It prefixes each Arabic value with a language tag for demo purposes.
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', 'src', 'app', 'data', 'decemberAdvent.json');
let data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
if (!Array.isArray(data.days)) {
  console.error('Invalid format: days missing');
  process.exit(1);
}
const langs = ['en', 'fr', 'de'];
const fields = ['title', 'theme', 'keyVerse', 'reference', 'devotional', 'prayer'];

data.days = data.days.map(day => {
  if (!day.translations) day.translations = {};
  langs.forEach(lang => {
    if (!day.translations[lang]) day.translations[lang] = {};
    fields.forEach(f => {
      const arVal = day[f] || '';
      // Simple placeholder translation
      let prefix = '';
      if (lang === 'en') prefix = 'English: ';
      else if (lang === 'fr') prefix = 'Français: ';
      else if (lang === 'de') prefix = 'Deutsch: ';
      day.translations[lang][f] = prefix + arVal;
    });
  });
  return day;
});
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
console.log('Filled placeholder translations for en, fr, de.');
