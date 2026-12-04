# دور (DOUR) - بازی کلمات و هیجان تیمی

بازی دورهمی جذاب و سریع کلمات (DOUR / Turn) ساخته شده با React، TypeScript و Tailwind CSS همراه با افکت‌های صوتی و موسیقی پویا و پشتیبانی کامل از زبان‌های فارسی و انگلیسی.

---

## 🚀 راهنمای انتشار روی گیت‌هاب پیجز (GitHub Pages)

این پروژه کاملاً برای انتشار روی **GitHub Pages** پیکربندی و آماده شده است (`base: './'` در Vite و ورک‌فلو خودکار GitHub Actions اضافه شده است).

### روش ۱: انتشار خودکار با GitHub Actions (ساده‌ترین روش)

1. مخزن (Repository) این پروژه را روی حساب گیت‌هاب خود پوش (`git push`) کنید.
2. در گیت‌هاب به تب **Settings** مخزن خود بروید.
3. از منوی سمت چپ گزینه **Pages** را انتخاب کنید.
4. در بخش **Build and deployment > Source**، گزینه **GitHub Actions** را انتخاب کنید.
5. به تب **Actions** بروید؛ مشاهده می‌کنید که ورک‌فلو `Deploy to GitHub Pages` به صورت خودکار اجرا شده و لینک سایت شما در دسترس قرار می‌گیرد:
   `https://<YOUR_USERNAME>.github.io/<REPO_NAME>/`

---

### روش ۲: ساخت بیلد دستی (Manual Build)

```bash
# ۱. نصب پیش‌نیازها
npm install

# ۲. ساخت نسخه نهایی
npm run build

# پوشه dist ساخته شده حاوی تمام فایل‌های استاتیک وب‌سایت آماده انتشار است.
```

---

## 🛠️ اجرای محلی (Local Development)

```bash
# نصب وابستگی‌ها
npm install

# اجرای سرور توسعه محلی
npm run dev
```

---

## ✨ ویژگی‌های برجسته
- 🟢 **۳ سطح سختی هوشمند کلمات**: آسان (تک‌کلمه‌ای)، متوسط (ترکیبی ۲ کلمه‌ای)، سخت (ضرب‌المثل‌ها و اصطلاحات ۳+ کلمه‌ای) و حالت ترکیبی.
- 🎵 **موتور صوتی دینامیک و غیرتکراری**: ۶ ملودی مجزا برای حدس درست، تیک‌تاک چوبی آرام‌بخش (به جای بوق ممتد و آزاردهنده)، آلارم اوج هیجان ۵ ثانیه آخر، و موسیقی امبینت منو.
- ⚡ **دکمه شناور Undo**: بازگشت سریع نوبت در صورت لمس تصادفی بدون توقف بازی.
- 📱 **پشتیبانی کامل از موبایل و تبلت**: سازگار با لمس سریع (Fast Tap)، ژیروسکوپ و ویبره هوشمند.

---

## 🧪 تست‌ها

```bash
npm test   # vitest: منطق بازی، ۱۰۰ سناریوی شبیه‌سازی، صدا و مسیرهای کاربر
```

آخرین اجرا (۱۸ نوامبر ۲۰۲۶): ۵ فایل، ۱۵۹ تست، همه قبول. تست‌های دستیِ مانده: یک دور کامل با چهار نفر واقعی، و مرور فهرست واژه‌ها برای واژهٔ تکراری یا نامناسب.

---

## Project docs / مستندات پروژه

- [STATUS.md](STATUS.md) — what works, what is half-done, known bugs, tech stack, live link
- [GOALS.md](GOALS.md) — proposed goals (**draft, not yet approved by Maryam**)
- [ROADMAP.md](ROADMAP.md) — placeholder until GOALS.md is approved
- [docs/project-brief.fa.md](docs/project-brief.fa.md) — Maryam's brief: goal, maintenance-mode rule, QA checklist
- [docs/claude-code-prompt.md](docs/claude-code-prompt.md) — starter prompt for Claude Code sessions
- [docs/play-store-guide.fa.md](docs/play-store-guide.fa.md) — Google Play release guide (moved from the repo root)
- [AGENTS.md](AGENTS.md) — rules for all AI tools · [SECURITY.md](SECURITY.md) — security rules

---

## دربارهٔ این پروژه (فارسی)

<div dir="rtl" align="right">

دور (Turn) — بازی مهمانی گروهی حدس کلمه به فارسی، PWA.

هدف، وضعیت امروز، تصمیم‌های قطعی، قدم بعدی و کارهای منتظر: [`docs/project-brief.fa.md`](docs/project-brief.fa.md)

</div>
