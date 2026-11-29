// Script to replace placeholder translations with the original Arabic values
// After running, each language (en, fr, de) will have the same text as Arabic.
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', 'src', 'app', 'data', 'decemberAdvent.json');
let data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
if (!Array.isArray(data.days)) {
  console.error('Invalid structure');
  process.exit(1);
}
const langs = ['en', 'fr', 'de'];
const fields = ['title', 'theme', 'keyVerse', 'reference', 'devotional', 'prayer'];

data.days = data.days.map(day => {
  if (!day.translations) day.translations = {};
  langs.forEach(lang => {
    if (!day.translations[lang]) day.translations[lang] = {};
    fields.forEach(f => {
      day.translations[lang][f] = day[f] || '';
    });
  });
  return day;
});
fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
console.log('Translations updated with Arabic values for en, fr, de.');
