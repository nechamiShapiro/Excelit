// בונה את האתר הסטטי: מעתיק את src/index.html ל-public ויוצר public/config.js
// מתוך משתני הסביבה של Vercel (SUPABASE_URL, SUPABASE_ANON_KEY).
import { mkdirSync, copyFileSync, writeFileSync } from 'node:fs';

const url = (process.env.SUPABASE_URL || '').trim();
const key = (process.env.SUPABASE_ANON_KEY || '').trim();

if (!url || !key) {
  console.error('חסרים משתני סביבה: SUPABASE_URL ו-SUPABASE_ANON_KEY');
  process.exit(1);
}
if (key.startsWith('sb_secret_') || /service_role/i.test(key)) {
  console.error('זה נראה כמו מפתח סודי (service_role). יש להשתמש רק במפתח ה-anon/publishable.');
  process.exit(1);
}

mkdirSync('public', { recursive: true });
copyFileSync('src/index.html', 'public/index.html');
copyFileSync('src/favicon.svg', 'public/favicon.svg');
copyFileSync('src/tour.mp4', 'public/tour.mp4');
writeFileSync(
  'public/config.js',
  'window.APP_CONFIG=' + JSON.stringify({ SUPABASE_URL: url, SUPABASE_ANON_KEY: key }) + ';\n'
);
console.log('נבנה בהצלחה: public/index.html + public/config.js');
