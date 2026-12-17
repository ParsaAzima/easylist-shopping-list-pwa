<div dir="rtl">

# ایزی‌لیست | EasyList

[![CI](https://github.com/ParsaAzima/easylist-shopping-list-pwa/actions/workflows/ci.yml/badge.svg)](https://github.com/ParsaAzima/easylist-shopping-list-pwa/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-installable-315C4C)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)

مدیریت ساده و آفلاین لیست خرید — یک PWA فارسی، راست‌چین و موبایل‌محور که بدون سرور و بدون نیاز به اینترنت کار می‌کند. همه داده‌ها روی همان دستگاه کاربر (IndexedDB) ذخیره می‌شوند.

> **EasyList** — an offline-first, Persian (RTL) shopping-list PWA built with React, Vite and Tailwind CSS. All data stays on-device in IndexedDB; no account, no server, works fully offline after the first load.

## ویژگی‌ها

- ساخت، ویرایش و حذف چند لیست خرید به‌همراه دسته‌بندی اقلام
- اقلام پرکاربرد (Frequent) برای اضافه‌کردن سریع به هر لیست
- علامت‌گذاری اقلام خریداری‌شده، حذف گروهی خریدشده‌ها و بازگردانی (Undo)
- کار کامل آفلاین با Service Worker و قابلیت نصب روی گوشی (PWA)
- حالت تیره/روشن/سیستم و اندازه فونت قابل تنظیم
- خروجی‌گرفتن (Backup JSON) و واردکردن پشتیبان، پاک‌کردن همه داده‌ها
- فونت وزیرمتن به‌صورت خودمیزبان (بدون وابستگی به CDN)

## پشته فناوری

- React 19 + TypeScript + Vite 7
- Tailwind CSS نسخه ۴
- Zustand برای مدیریت state و Dexie (IndexedDB) برای ذخیره‌سازی محلی
- React Router با `HashRouter` (سازگار با هر هاست استاتیک)

## شروع سریع (توسعه محلی)

پیش‌نیاز: Node.js نسخه ۲۲ (فایل `.nvmrc` موجود است).

```bash
npm install
npm run dev
```

سپس آدرس `http://localhost:5173` را در مرورگر باز کنید.

دستورهای مفید:

| دستور | توضیح |
| --- | --- |
| `npm run dev` | اجرای سرور توسعه |
| `npm run typecheck` | بررسی تایپ‌ها با `tsc --noEmit` |
| `npm run build` | بیلد production در پوشه `dist` |
| `npm run preview` | پیش‌نمایش بیلد production به‌صورت محلی |

> نکته: Service Worker فقط در حالت production فعال است؛ برای تست آفلاین، ابتدا `npm run build` بگیرید و بعد `npm run preview` را اجرا کنید.

## دیپلوی روی Cloudflare

نسخه زنده: **https://easylist-shopping-list-pwa.parsaazima489.workers.dev**

> نکته: در نسخه‌های جدید Cloudflare، Pages روی Workers اجرا می‌شود و ساخت پروژه Pages کلاسیک از طریق API دیگر ممکن نیست (خطای 8000000). به همین دلیل این پروژه خروجی `dist` را به‌صورت **Workers Static Assets** دیپلوی می‌کند (`wrangler.toml` + `public/_headers` در ریپو موجودند). فال‌بک SPA هم با `not_found_handling = "single-page-application"` انجام می‌شود.

### روش ۱ — دیپلوی مستقیم با Wrangler

```bash
npm install
npm run build
npx wrangler login          # یک‌بار، برای ورود به حساب Cloudflare
npx wrangler deploy
```

برای اجرای محلی دقیقاً با محیط Cloudflare:

```bash
npx wrangler dev
```

### روش ۲ — اتصال به GitHub در داشبورد (Workers Builds)

1. وارد [داشبورد Cloudflare](https://dash.cloudflare.com) شوید و از **Workers & Pages → Create** یک Worker را به ریپوی GitHub این پروژه وصل کنید.
2. تنظیمات بیلد را این‌طور وارد کنید:

   | تنظیم | مقدار |
   | --- | --- |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Root directory | `/` |

3. متغیر محیطی `NODE_VERSION=22` را هم در بخش Environment variables بیفزایید (یا به `.nvmrc` تکیه کنید).

### هدرهای کش و امنیت

فایل `public/_headers` روی Cloudflare اعمال می‌شود:

- `/index.html` و `/sw.js` همیشه `must-revalidate` هستند تا کاربرها سریع نسخه جدید را بگیرند.
- فونت‌ها و آیکن‌ها `immutable` با کش یک‌ساله کش می‌شوند؛ اگر این فایل‌ها را عوض کردید، نامشان را هم عوض کنید یا نسخه کش Service Worker را در `public/sw.js` بالا ببرید.
- هدرهای امنیتی (`nosniff`، `X-Frame-Options`، HSTS و …) روی همه پاسخ‌ها ست شده‌اند.

## انتشار روی GitHub

```bash
git init -b main
git add .
git commit -m "feat: initial release of EasyList PWA"
```

بعد در GitHub یک ریپوی جدید بسازید و پوش کنید:

```bash
git remote add origin https://github.com/<USERNAME>/easylist-shopping-list-pwa.git
git push -u origin main
```

فایل `.gitignore` پوشه‌های `node_modules`، `dist` و `.wrangler` را نادیده می‌گیرد. workflow موجود در `.github/workflows/ci.yml` روی هر push و Pull Request تایپ‌چک و بیلد را اجرا می‌کند و Dependabot هم هر هفته وابستگی‌ها را بررسی می‌کند.

## ساختار پروژه

```
src/
  components/   پوسته برنامه و کامپوننت‌های UI
  db/           لایه IndexedDB با Dexie
  lib/          ابزارهای کمکی (قالب‌بندی تاریخ/عدد و…)
  pages/        صفحه خانه، جزئیات لیست، اقلام پرکاربرد، تنظیمات
  store/        مدیریت state با Zustand
public/
  sw.js             Service Worker آفلاین
  manifest.webmanifest
  fonts/            فونت وزیرمتن
  icons/            آیکن‌های PWA
  _headers          هدرهای Cloudflare
  _redirects        (بدون قاعده؛ فال‌بک SPA با wrangler.toml است)
```

## مجوز

MIT — فایل `LICENSE` را ببینید.

</div>
