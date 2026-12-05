# Love N Laundry — Blue Theme Patch

این بسته برای نسخه `master` پروژه `Ellwis/laundry` تهیه شده است.

## فایل‌ها
- `src/app/theme-blue.css`: لایه‌ی رنگ و استایل آبی/سرمه‌ای روی CSS فعلی؛ کلاس‌ها و منطق موجود را حذف نمی‌کند.
- `src/app/layout.tsx`: بارگذاری Glisse و لایه‌ی تم جدید را به Root Layout اضافه می‌کند.

## اعمال تغییرات
1. از ریشه پروژه اجرا کن:
   ```bash
   npm install glisse
   ```
   این دستور `package.json` و `package-lock.json` را هماهنگ می‌کند.
2. فایل `theme-blue.css` را در مسیر `src/app/theme-blue.css` قرار بده.
3. فایل `layout.tsx` داخل بسته را جایگزین `src/app/layout.tsx` کن.
4. بررسی کن:
   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```

## رنگ‌های پایه
- Primary: `#2563EB`
- Midnight: `#0F172A`
- Secondary: `#3B82F6`
- Background: `#F5F8FD`
- Surface: `#FFFFFF`
- Border: `#DBE5F2`

## نکته
این تغییرات رنگ‌بندی و ظاهر مشترک صفحات موجود را پوشش می‌دهد و منطق سفارش، احراز هویت، API و دیتابیس را تغییر نمی‌دهد.
Glisse نصب و stylesheet آن بارگذاری می‌شود؛ اجزای فعلی فرم‌ها و جدول‌ها عمداً با منطق قبلی نگه داشته شده‌اند تا بدون بازنویسی کنترل‌های stateful، رفتار برنامه تغییر نکند.
