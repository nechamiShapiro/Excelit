// מכין את תיקיית desktop/app מתוך הבנייה של האתר (public). רצים אחרי: npm run build בשורש.
import { cpSync, rmSync, writeFileSync, existsSync } from 'node:fs';
const key = (process.env.SUPABASE_ANON_KEY || '').trim();
const url = (process.env.SUPABASE_URL || 'https://jtlemnwrgjbtzevwsxmc.supabase.co').trim();
if (!key) { console.error('חסר SUPABASE_ANON_KEY'); process.exit(1); }
if (!existsSync('../public/index.html')) { console.error('יש להריץ קודם npm run build בשורש הפרויקט'); process.exit(1); }
rmSync('app', { recursive: true, force: true });
cpSync('../public', 'app', { recursive: true });
// בתוכנה אין rewrite של Vercel, לכן פונים ישירות ל-Supabase
writeFileSync('app/config.js', 'window.APP_CONFIG=' + JSON.stringify({ SUPABASE_URL: url, SUPABASE_ANON_KEY: key }) + ';\n');
console.log('app/ מוכן');
