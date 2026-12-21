// בונה את האתר כך שכל הקבצים נטענים מאותה כתובת (בלי CDN חיצוני), כדי לעבוד גם ברשתות מסוננות.
// - מעתיק ספריות מ-node_modules אל public/vendor
// - בונה CSS של Tailwind וגופני Heebo מקומיים
// - יוצר public/config.js (הדפדפן מדבר עם Supabase דרך /sb שמוגדר כ-rewrite ב-vercel.json)
import { mkdirSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const key = (process.env.SUPABASE_ANON_KEY || '').trim();
if (!key) { console.error('חסר משתנה סביבה: SUPABASE_ANON_KEY'); process.exit(1); }
if (key.startsWith('sb_secret_') || /service_role/i.test(key)) {
  console.error('זה נראה כמו מפתח סודי (service_role). יש להשתמש רק במפתח ה-anon/publishable.'); process.exit(1);
}

mkdirSync('public/vendor', { recursive: true });
mkdirSync('public/fonts', { recursive: true });

const vendor = {
  'react.js': 'react/umd/react.production.min.js',
  'react-dom.js': 'react-dom/umd/react-dom.production.min.js',
  'prop-types.js': 'prop-types/prop-types.min.js',
  'react-is.js': 'react-is/umd/react-is.production.min.js',
  'recharts.js': 'recharts/umd/Recharts.js',
  'htm.js': 'htm/dist/htm.js',
  'supabase.js': '@supabase/supabase-js/dist/umd/supabase.js',
  'xlsx.js': 'xlsx/dist/xlsx.full.min.js',
};
for (const [out, src] of Object.entries(vendor)) {
  const p = 'node_modules/' + src;
  if (!existsSync(p)) { console.error('קובץ חסר: ' + p); process.exit(1); }
  copyFileSync(p, 'public/vendor/' + out);
}

// Tailwind
execFileSync(process.execPath, ['node_modules/tailwindcss/lib/cli.js', '-c', 'tailwind.config.cjs', '-i', 'src/tw.css', '-o', 'public/tw.css', '--minify'], { stdio: 'inherit' });

// גופנים (אם חסר קובץ - ממשיכים עם גופן מערכת)
const ranges = {
  hebrew: 'U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
};
let css = '';
for (const w of [400, 500, 700]) for (const sub of ['hebrew', 'latin']) {
  const f = `heebo-${sub}-${w}-normal.woff2`, p = 'node_modules/@fontsource/heebo/files/' + f;
  if (!existsSync(p)) { console.warn('גופן חסר (מדלג): ' + f); continue; }
  copyFileSync(p, 'public/fonts/' + f);
  css += `@font-face{font-family:'Heebo';font-style:normal;font-display:swap;font-weight:${w};src:url(/fonts/${f}) format('woff2');unicode-range:${ranges[sub]}}\n`;
}
writeFileSync('public/fonts.css', css);

copyFileSync('src/index.html', 'public/index.html');
copyFileSync('src/favicon.svg', 'public/favicon.svg');
<<<<<<< HEAD
writeFileSync('public/config.js', 'window.APP_CONFIG=' + JSON.stringify({ SUPABASE_URL: '/sb', SUPABASE_ANON_KEY: key }) + ';\n');
console.log('נבנה בהצלחה');
=======
copyFileSync('src/tour.mp4', 'public/tour.mp4');
writeFileSync(
  'public/config.js',
  'window.APP_CONFIG=' + JSON.stringify({ SUPABASE_URL: url, SUPABASE_ANON_KEY: key }) + ';\n'
);
console.log('נבנה בהצלחה: public/index.html + public/config.js');
>>>>>>> main
