// Script to ensure each day in decemberAdvent.json has a 'tags' array (empty if none)
const fs = require('fs');
const path = 'src/app/data/decemberAdvent.json';
const fullPath = require('path').join(__dirname, '..', path);
let data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
if (Array.isArray(data.days)) {
  data.days = data.days.map(day => {
    if (!day.hasOwnProperty('tags')) {
      day.tags = [];
    }
    return day;
  });
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf8');
  console.log('Tags field ensured for all days.');
} else {
  console.error('Unexpected format in decemberAdvent.json');
}
