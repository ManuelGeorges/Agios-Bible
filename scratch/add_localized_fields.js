// Script to add language-specific copies for day fields in decemberAdvent.json
// For each day, creates a `translations` object with keys: ar, en, fr, de
// Copies Arabic strings into each language (you can later edit the translations manually).
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', 'src', 'app', 'data', 'decemberAdvent.json');
let data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
if (!Array.isArray(data.days)) {
  console.error('Unexpected format: days not an array');
  process.exit(1);
}
const langs = ['ar', 'en', 'fr', 'de'];
const fields = ['title', 'theme', 'keyVerse', 'reference', 'devotional', 'prayer'];

data.days = data.days.map(day => {
  if (!day.translations) {
    day.translations = {};
    langs.forEach(lang => {
      day.translations[lang] = {};
      fields.forEach(f => {
        // Use existing Arabic value as fallback for all languages
        day.translations[lang][f] = day[f] || '';
      });
    });
  }
  return day;
});

fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
console.log('Added translations scaffolding for all days.');
