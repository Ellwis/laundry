export const siteConfig = {
  name: 'آدرینا لاندری',
  shortName: 'آدرینا',
  title: 'خشکشویی آنلاین آدرینا | ثبت سفارش از خانه',
  description: 'لباس‌ها و خدمات خشکشویی را آنلاین انتخاب کن، نشانی و زمان دریافت را ثبت کن و سفارشت را از حساب کاربری پیگیری کن.',
  supportPhone: '02121000544',
  supportHours: 'شنبه تا پنج‌شنبه، ۹ تا ۱۸',
  locale: 'fa_IR',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
} as const;
