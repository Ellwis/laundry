export const siteConfig = {
  name: 'آدرینا لاندری',
  shortName: 'آدرینا',
  title: 'خشکشویی آنلاین آدرینا لاندری | دریافت و تحویل از درب منزل',
  description: 'ثبت آنلاین سفارش خشکشویی، لباسشویی، لکه‌بری، اتوکشی و خدمات تخصصی لباس با دریافت و تحویل از درب منزل.',
  supportPhone: '02121000544',
  supportHours: 'شنبه تا پنج‌شنبه، ۹ تا ۱۸',
  locale: 'fa_IR',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
} as const;
