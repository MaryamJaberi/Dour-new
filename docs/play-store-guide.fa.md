# راهنمای گام‌به‌گام انتشار بازی «دور (Dour / Turn)» در Google Play Store

> **این کار فعلاً متوقف است** (تصمیم ۴ دسامبر ۲۰۲۶ در [GOALS.md](../GOALS.md)). راهنما برای بعد نگه داشته شده و آخرین بار در ۲۴ دسامبر ۲۰۲۶ بازبینی شد.

بستهٔ اندروید با **Capacitor** ساخته می‌شود.

## پیش از شروع: این‌ها باید حل شوند

1. **شناسهٔ برنامه.** شناسهٔ «دور» `io.github.maryamjaberi.dour` است. این برنامه از پیش در Play Console با نام «Dour - Party Word Game» ساخته شده است، پس برنامهٔ تازه نساز. نام برنامه را می‌توان عوض کرد، شناسه را نه. `com.solonovate.dour` مال بازی «دور: زبان» است. هر آپلود تازه باید با همان کلید آپلودی امضا شود که Play Console برای این برنامه می‌شناسد، و `version_code` آن از همهٔ آپلودهای قبلی بزرگ‌تر باشد.
2. **گردش‌کار ساخت اندروید.** `android-build.yml` در ۲۴ دسامبر ۲۰۲۶ برای اولین بار برنامه را کامل ساخت. سکرت‌های امضا هنوز تنظیم نشده‌اند، پس فایل `.aab` امضا ندارد و Google Play آن را نمی‌پذیرد. فایل APK هم هنوز روی گوشی امتحان نشده است.
3. **حذف حساب.** گوگل برای هر برنامه‌ای که ورود با حساب دارد، راه حذف حساب داخل برنامه و یک لینک وب برای درخواست حذف می‌خواهد ([راهنمای گوگل](https://support.google.com/googleplay/android-developer/answer/13327111)). حذف داده‌های بازی از داخل برنامه ساخته شده است. صفحهٔ وب جدا برای درخواست حذف هنوز نیست، و حذف خود رکورد ورود با پیام انجام می‌شود، چون با «دور: زبان» و «میز خدا» (مافیا) مشترک است.
4. **ورود با گوگل در اندروید.** به احتمال زیاد داخل بستهٔ اندروید کار نمی‌کند، چون گوگل ورود در WebView را می‌بندد. روی گوشی امتحان نشده است. ساده‌ترین راه، برداشتن ورود از نسخهٔ اندروید است.
5. **آفلاین.** بستهٔ اندروید همهٔ فایل‌های بازی را همراه دارد و دیگر چیزی از سایت‌های دیگر لازم ندارد. پیش از نوشتن «آفلاین» در متن فروشگاه، یک بار روی گوشی واقعی در حالت هواپیما امتحانش کن.

نسخهٔ هدف اندروید (API 36) با شرط فعلی گوگل می‌خواند.

---

## بخش ۱: چطور فایل اندروید (`.aab` و `.apk`) را از گیت برداری؟

### روش الف — ساخت خودکار در GitHub Actions (ساده‌ترین روش، بدون نیاز به Android Studio!)
1. اگر قبلاً برای این برنامه فایلی آپلود کرده‌ای، همان کلید قبلی را به کار ببر و کلید تازه نساز. وگرنه یک بار روی کامپیوتر خودت کلید امضای انتشار (`release.keystore`) بساز (این فایل **هرگز** نباید وارد گیت شود؛ یک جای امن مثل Google Drive شخصی نگهش دار!):
   ```bash
   keytool -genkey -v -keystore release.keystore -alias dour-release -keyalg RSA -keysize 2048 -validity 10000
   ```
   از تو یک رمز (`KEYSTORE_PASSWORD`) و نام و کشور می‌پرسد. رمزها را یادداشت کن.
2. فایل `release.keystore` را به Base64 تبدیل کن (در PowerShell):
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore")) | Set-Clipboard
   ```
3. در گیت‌هاب برو به **Settings → Secrets and variables → Actions → New repository secret** و این ۴ سکرت را اضافه کن:
   - `ANDROID_KEYSTORE_BASE64`: متن کپی‌شده از مرحله قبل
   - `ANDROID_KEYSTORE_PASSWORD`: رمز keystore
   - `ANDROID_KEY_ALIAS`: `dour-release`
   - `ANDROID_KEY_PASSWORD`: رمز کلید (معمولاً همان رمز keystore)
4. حالا در گیت‌هاب برو به تب **Actions → Build Android Release (AAB & APK) → Run workflow**. در هر آپلود تازه، `version_code` باید از دفعهٔ قبل بزرگ‌تر باشد.
5. وقتی ساخت تمام شد، پایین صفحه در بخش **Artifacts** دو فایل آمادهٔ دانلود می‌بینی:
   - **`dour-playstore-aab`**: فایل **`app-release.aab`** برای آپلود در Google Play Console. اگر سکرت‌ها تنظیم نشده باشند، این فایل امضا ندارد و پذیرفته نمی‌شود.
   - **`dour-test-apk`**: فایل **`app-debug.apk`** برای نصب و تست مستقیم روی گوشی اندرویدی خودت.

### روش ب — ساخت روی کامپیوتر شخصی با Android Studio
```bash
git pull origin main
npm install
npm run android:sync
npm run android:open
```
در Android Studio از منوی **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)** فایل را با همان `release.keystore` بساز.

---

## بخش ۲: در Google Play Console به ترتیب چه کارهایی بکنی و چه چیزهایی بنویسی؟

وارد **[play.google.com/console](https://play.google.com/console)** شو و برنامهٔ **Dour - Party Word Game** را باز کن. گام ۱ فقط برای مرجع مانده، چون برنامه از پیش ساخته شده است.

### گام ۱ — ساخت اپلیکیشن (Create App)
- **App name (نام برنامه)**: `دور - Dour | بازی کلمات گروهی` (یا به انگلیسی: `Dour - Turn Party Word Game`)
- **Default language (زبان پیش‌فرض)**: `Persian (fa)` یا `English (en-US)` (بعداً می‌توانی هر دو زبان را در Store Listing اضافه کنی)
- **App or game**: **`Game`**
- **Free or paid**: **`Free`**
- تیک‌های Declarations (Developer Program Policies & US export laws) را بزن و **Create app** را بزن.

---

### گام ۲ — تکمیل بخش App Content (محتوای برنامه — اجباری)
از منوی سمت چپ برو به **Policy and programmes → App content** و همهٔ موارد زیر را تکمیل کن:

1. **Privacy Policy (سیاست حفظ حریم خصوصی)**:
   - لینک زیر را وارد کن (روی سایت منتشر شده است):
     `https://maryamjaberi.github.io/Dour/privacy-policy.html`

2. **App access (دسترسی به برنامه)**:
   - گزینهٔ **`All functionality in my app is available without any access restrictions`** را انتخاب کن (چون ورود با گوگل کاملاً اختیاری است و بازی بدون لاگین اجرا می‌شود).

3. **Ads (تبلیغات)**:
   - **`No, my app does not contain ads`**

4. **Content rating (رده‌بندی سنی - IARC)**:
   - ایمیل خودت را وارد کن → دسته: **`Game`** → به همهٔ سوالات خشونت، قمار، الفاظ رکیک و محتوای بزرگسال پاسخ **`No`** بده → نتیجه معمولاً **PEGI 3 / Everyone (E)** می‌شود → **Save & Submit**.

5. **Target audience (مخاطبان هدف)**:
   - فقط سن‌هایی را انتخاب کن که بازی واقعاً برایشان طراحی شده است. اگر زیر ۱۳ سال هم باشد، قواعد ویژهٔ کودکان گوگل لازم می‌شود.
   - سوال *"Could your store listing unintentionally appeal to children?"* → پیش از جواب، تصویرهای فروشگاه را بررسی کن. شخصیت‌های کارتونی بازی ممکن است از نظر گوگل برای کودکان جذاب باشند.

6. **News apps / COVID-19 / Financial features / Government apps**:
   - برای همه **`No`** انتخاب کن.

7. **Data safety (ایمنی داده‌ها)**:
   - *"Does your app collect or share any of the required user data types?"* → **`Yes`** (به خاطر ورود اختیاری با گوگل در Firebase)
   - *"Is all of the user data collected by your app encrypted in transit?"* → **`Yes`** (Firebase از HTTPS/TLS استفاده می‌کند)
   - *"Do you provide a way for users to request that their data is deleted?"* → فقط بعد از ساخت راه حذف حساب (بخش «پیش از شروع») **`Yes`** را بزن.
   - اگر ورود با گوگل در نسخهٔ اندروید بماند، این موردها را تیک بزن (همه Collected و Optional):
     - **Personal info → Name** (Collected, Optional, Purpose: App functionality / Account management)
     - **Personal info → Email address** (Collected, Optional, Purpose: App functionality / Account management)
     - **Personal info → User IDs** (شناسهٔ حساب)
     - **App activity → Other actions** (نتیجهٔ مسابقه‌ها، آمار و تنظیمات)
     - **App activity → Other user-generated content** (بسته‌های واژه و نام بازیکنان)
     - نشانی عکس پروفایل هم ذخیره می‌شود؛ هنگام پر کردن فرم ببین گوگل آن را زیر کدام نوع می‌خواهد.
   - برای **Shared with third parties** → **`No`** (داده فروخته نمی‌شود و Firebase فقط سرویس‌دهنده است). بسته‌های واژه را فقط خود کاربر با کد متنی به دیگران می‌دهد.

---

### گام ۳ — تکمیل صفحهٔ فروشگاه (Main store listing)
از منوی سمت چپ برو به **Grow → Store presence → Main store listing**:

- **App name**:
  `دور - Dour | بازی گروهی کلمات`
- **Short description (توضیح کوتاه — حداکثر ۸۰ کاراکتر)**:
  - فارسی: `بازی دورهمی سریع و پرهیجان حدس کلمات با یک گوشی! فارسی و انگلیسی، بدون تبلیغ`
  - انگلیسی: `Fast-paced party word guessing game on one phone! Persian & English, ad-free`
- **Full description (توضیح کامل)**:
  - **فارسی**:
    ```text
    «دور (Dour / Turn)» یک بازی گروهی، دورهمی و پرانرژی حدس کلمات است که فقط با یک گوشی موبایل انجام می‌شود!

    ✨ ویژگی‌های کلیدی:
    • بازی تیمی ۴، ۶ یا ۸ نفره (یارها روبه‌روی هم در دایره می‌نشینند)
    • فارسی و انگلیسی
    • ۳ سطح سختی: آسان (بیشتر تک‌واژه)، متوسط (ترکیبی)، سخت (عبارت‌های بلند و ضرب‌المثل‌ها) + حالت ترکیبی
    • ۱۴ دسته‌بندی متنوع شامل علم و فضا، اسطوره و فانتزی، فرهنگ و هنر، خوراکی‌ها، حیوانات، تکنولوژی و...
    • امکان ساخت بسته کلمه اختصاصی و اشتراک‌گذاری کد آن با دوستان
    • چالش روزانه (Daily Challenge)، جدول برترین‌ها و ۱۰ دستاورد جذاب
    • بدون تبلیغات و با افکت‌های صوتی
    ```
  - **انگلیسی**:
    ```text
    Dour (Turn) is a high-energy, pass-the-phone party word guessing game for 4, 6, or 8 players!

    ✨ Highlights:
    • Sit in a circle with teammates opposite each other and race the clock clockwise
    • Persian and English
    • 3 difficulty levels: mostly single words, short compounds, and longer phrases with idioms & proverbs, plus a mixed mode
    • 14 rich categories including Science & Space, Mythology & Fantasy, Culture & Arts, Tech, Food, and more
    • Create & share Custom Word Packs with friends via share codes
    • Daily Challenge with streaks, Party Leaderboard, and 10 unlockable Achievements
    • Completely ad-free
    ```
- **App category**: `Games` → `Word` (یا `Party`)
- **Tags**: `Word`, `Party`, `Multiplayer`, `Casual`
- **Graphics (تصاویر مورد نیاز)**:
  - **App icon (`512×512 PNG`)**: فایل `public/icon-512.png`
  - **Feature graphic (`1024×500 PNG`)**: یک بنر `1024×500` با عنوان «دور - Dour» (هنوز ساخته نشده؛ می‌توانی در Canva بسازی)
  - **Phone screenshots**: حداقل ۲ اسکرین‌شات عمودی از گوشی (صفحه اول، انتخاب دسته‌بندی، صفحه بازی و صفحه برنده)

---

### گام ۴ — آپلود فایل `.aab` و انتشار (Testing → Production)
1. اگر حساب توسعه‌دهندهٔ شخصی جدید (ساخته‌شده بعد از ۱۳ نوامبر ۲۰۲۳) داری، گوگل‌پلی قبل از انتشار عمومی (Production) یک **Closed Testing با حداقل ۱۲ تستر به مدت ۱۴ روز پیوسته** می‌خواهد ([راهنمای گوگل](https://support.google.com/googleplay/android-developer/answer/14151465)).
2. برو به **Test and release → Testing → Closed testing** (یا اگر حسابت قدیمی/سازمانی است مستقیم **Production**):
   - روی **Create new release** کلیک کن.
   - فایل **`app-release.aab`** را که از GitHub Actions دانلود کردی آپلود کن.
   - **Release name**: `1.0.0`
   - **Release notes**:
     - فارسی: `انتشار نسخه اول بازی گروهی دور به فارسی و انگلیسی، ۱۴ دسته‌بندی، بسته‌های کلمه اختصاصی، چالش روزانه و دستاوردها.`
     - انگلیسی: `Initial release of Dour (Turn) in Persian and English, with 14 categories, custom word packs, daily challenges, and achievements.`
   - روی **Next → Save → Go to Publishing overview → Send changes for review** کلیک کن.
3. بعد از ۱۴ روز تست، دکمهٔ **Apply for production** را بزن. گوگل می‌گوید بررسی این درخواست معمولاً تا ۷ روز طول می‌کشد. بعد از تأیید، نسخهٔ عمومی را از بخش **Production** منتشر کن.
