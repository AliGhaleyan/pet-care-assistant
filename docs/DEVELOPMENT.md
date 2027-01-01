# راه‌اندازی محیط توسعه

برای این مرحله Node.js 24 و pnpm 10.34.11 را در ریشه پروژه استفاده کنید. راه‌اندازی رابط به فایل محیطی یا حساب Supabase نیاز ندارد.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

در [محیط محلی](http://localhost:3000) مسیر پیش‌فرض به فارسی می‌رود. مسیر /en برای انگلیسی است. وضعیت چک‌لیست نمایشی فقط در حافظه صفحه می‌ماند.

## بررسی تغییرات

```bash
pnpm exec playwright install chromium
pnpm check
```

روی لینوکس تازه برای نصب کتابخانه‌های مرورگر از `pnpm exec playwright install --with-deps chromium` استفاده کنید. برای استفاده از Chromium موجود می‌توانید متغیر CHROMIUM_PATH را به مسیر اجرایی آن تنظیم کنید.

دستور check به ترتیب ESLint، قالب‌بندی Prettier، تولید تایپ مسیرها و بررسی TypeScript، تست واحد، بیلد و تست مرورگر را اجرا می‌کند. برای بررسی جداگانه از pnpm lint، pnpm format:check، pnpm typecheck و pnpm test استفاده کنید. قبل از pnpm test:e2e یک بار pnpm build را اجرا کنید و پورت ۳۱۰۰ را آزاد بگذارید. هنگام بیلد سرور توسعه را متوقف کنید.

Husky هنگام نصب، بررسی فایل‌های مرحله‌بندی‌شده با lint-staged را به قبل از کامیت اضافه می‌کند.

## ابزارهای اختیاری در محیط جدید

چهار مهارت در .agents/skills قرار دارند. راهنمای Graphify در .codex/skills همراه با تنظیم محلی hook-check است. قبل از فعال کردن هوک در محیط دیگر، Graphify را نصب کنید. ابزارهای اجرایی محلی در Git قرار نمی‌گیرند.

دستورهای زیر برای محیط تازه Linux یا WSL با Node.js، Python و uv هستند. برای جلوگیری از تغییر نسخه ابزارهای سایر پروژه‌ها ابتدا نسخه نصب‌شده را بررسی کنید.

```bash
npm install --global pnpm@10.34.11 @playwright/cli@0.1.27
uv tool install graphifyy==0.9.140
graphify --version
playwright-cli --version
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "pet care" --domain product -n 1
```

برای RTK از [نسخه 1.4.0](https://github.com/rtk-ai/rtk/releases/tag/v1.4.0) متناسب با سیستم استفاده کنید. ابزار با دستورهای rtk --version و rtk git status قابل بررسی است. بازنویسی سراسری دستورهای شِل فعال نشده است. برای Caveman از /caveman استفاده کنید. پس از باز کردن پروژه در محیط جدید، جلسه تازه Codex را آغاز کنید.

برای آزمایش نمودار، docs/ERD.html را در مرورگر باز کنید. تغییر گروه‌ها، جست‌وجوی visit_task_proposals و انتخاب یک جدول مرتبط را بررسی کنید.

## منابع و نسخه‌های نصب‌شده

- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6/.claude/skills/ui-ux-pro-max) با داده‌ها و اسکریپت‌های جست‌وجو
- [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines)
- [Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli/tree/030f1f2d2e9462631507ec8a4957d79d5f9ae5c5/skills/playwright-cli)
- [Caveman](https://github.com/JuliusBrussee/caveman/tree/95227c7c981aa64e97c2398cb3d704e2612fe4b7/skills/caveman)
- [Graphify](https://github.com/Graphify-Labs/graphify) با بسته graphifyy
- [RTK](https://github.com/rtk-ai/rtk) برای خلاصه‌سازی خروجی ترمینال

## برنامه اجرای محلی

Next.js با pnpm dev روی میزبان اجرا می‌شود. Docker سرویس‌های Supabase محلی را اجرا می‌کند. تنظیمات خصوصی در .env.local خواهند بود. محیط‌های Staging و Production هر کدام پروژه Supabase مستقل خواهند داشت.
