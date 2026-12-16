# אקסלית (EXCELIT)

ניהול ובקרת תיקים לצוות חשבות. פותח על ידי TNG.

אתר סטטי (React + Tailwind + Recharts, נטענים מ-CDN) שמתחבר ל-**Supabase** (מסד נתונים + סנכרון בזמן אמת + התחברות) ונפרס ב-**Vercel**.

## מבנה הפרויקט

```
src/index.html        האפליקציה כולה (קובץ אחד)
scripts/build.mjs     בנייה: מעתיק ל-public ויוצר config.js ממשתני סביבה
supabase/schema.sql   טבלה, הרשאות (RLS), פונקציית עדכון ו-Realtime
vercel.json           הגדרות פריסה
.env.example          שמות משתני הסביבה
```

## הקמה צעד אחר צעד

### 1. Supabase
1. ליצור פרויקט חדש ב-https://supabase.com.
2. ב-**SQL Editor** להדביק את התוכן של `supabase/schema.sql` ולהריץ.
5. ב-**Project Settings → API** להעתיק את **Project URL** ואת מפתח ה-**anon / publishable** (לא את ה-service_role!).

### 2. Git
```bash
git init
git add .
git commit -m "EXCELIT"
git remote add origin <כתובת הריפוזיטורי>
git push -u origin main
```

### 3. Vercel
1. **Add New → Project** ולייבא את הריפוזיטורי.
2. הגדרות הפריסה נקראות מ-`vercel.json` (Build: `npm run build`, Output: `public`).
3. ב-**Environment Variables** להוסיף:
   - `SUPABASE_URL` = ה-Project URL
   - `SUPABASE_ANON_KEY` = מפתח ה-anon
4. **Deploy**.

כל שינוי בקוד שנדחף ל-Git יגרום לפריסה מחדש אוטומטית.

### בדיקה מקומית (לא חובה)
```bash
SUPABASE_URL=... SUPABASE_ANON_KEY=... npm run build
npx serve public
```

## איך הנתונים נשמרים
טבלה אחת, `public.docs`, עם עמודות `collection`, `id`, `data` (JSON). האוספים: `requests` (בדיקות ראשונות ושניות), `old`, `third`, `attendance`, `manual`, `months`/`mrows` (בדיקה לפי חודשים), `pages`/`prows` (עמודים מותאמים), `config` (רשימת בנות, כותרות). שינויים מסונכרנים בין המשתמשות בזמן אמת דרך Supabase Realtime.

## אבטחה: מה חשוב לדעת
- מפתח ה-anon נחשף בדפדפן **בכוונה**. ההגנה היא התחברות חובה (אימייל+סיסמה או Google) וה-RLS ב-schema.sql. הרשאת מנהל: app_metadata.role='admin'. כדי לא לאפשר הרשמה עצמית יש לכבות Allow new users to sign up.
- כל משתמשת מחוברת יכולה לקרוא ולכתוב את כל הטבלה. ההבחנה בין מנהלת לבודקת, ובחירת השם מהרשימה, מתבצעות בדפדפן בלבד.
- סיסמת המנהלת (`TNG100`) כתובה בקוד ב-`src/index.html` (חפשו `TNG100`), ולכן צריך להחליף אותה לפני שימוש אמיתי. זו הגנה לממשק, לא אבטחה אמיתית.
- לאבטחה מלאה לפי תפקיד יש להעביר את ההרשאות ל-Supabase (תפקיד `admin` ב-`app_metadata` ומדיניות RLS נפרדת לכל אוסף).
- אין יומן שינויים (audit log) ואין גיבוי אוטומטי בתוכנית החינמית. מומלץ להפעיל גיבויים ב-Supabase.
- מידע אישי: האפליקציה שומרת שמות ושעות נוכחות. יש לוודא התאמה למדיניות הפרטיות של הארגון.

## מגבלות ידועות
- הספריות נטענות מ-CDN חיצוניים (jsdelivr, cdnjs, Tailwind, Google Fonts) בגרסאות קבועות. בארגון שחוסם CDN אפשר להעתיק אותן לתיקיית הפרויקט.
- תוכנית Supabase חינמית עוצרת פרויקט לא פעיל לאחר תקופה.
- הנתונים שנוצרו בגרסה שרצה ב-claude.ai לא עוברים אוטומטית. אם צריך, אפשר לייצא אותם ולהזין לטבלה.


## חשבונות
- התחברות: אימייל + סיסמה בלבד.
- מנהלת (app_metadata.role='admin') מנהלת חשבונות בלשונית "חשבונות": הוספה, עריכת שם/תפקיד, איפוס סיסמה, השבתה ומחיקה. הפעולות רצות דרך Edge Function בשם admin-users (משתמשת במפתח service_role בצד השרת בלבד).
- בנות: בכניסה ראשונה בוחרות שם וסיסמה אישית. השם נשמר ב-app_metadata (רק מנהלת/שרת יכולים לשנות אותו), והוא ה-Current User שעליו נרשמים התיקים.
- "הפרופיל שלי": שינוי סיסמה אישית.


## רשתות מסוננות (משרדי ממשלה)
האתר לא טוען שום דבר מכתובות חיצוניות: הספריות והגופנים נבנים לתוך האתר (scripts/build.mjs), והקריאות למסד הנתונים עוברות דרך הכתובת של האתר עצמו (`/sb/...` ב-vercel.json, rewrite ל-Supabase). אין WebSocket: הסנכרון הוא בדיקת שינויים כל 5 שניות. אם משנים פרויקט Supabase יש לעדכן את הכתובת ב-vercel.json.


## תוכנה למחשב (EXE)
תיקיית `desktop/` עוטפת את האתר בתוכנת Windows (Electron, קובץ נייד יחיד `Excelit.exe`, בלי התקנה). הממשק יושב בתוך התוכנה והנתונים ב-Supabase, כך שכל המשתמשות עובדות על אותו מסד.
הבנייה רצה ב-GitHub Actions (`.github/workflows/build-exe.yml`): לשונית Actions, הרצה אחרונה, Artifacts, `Excelit-exe`.
