export interface TemplateDefinition {
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly description: string;
  readonly basePrice: number;
  readonly deliveryDays: number;
  readonly image: string;
  readonly highlights: readonly string[];
  readonly isPopular: boolean;
  readonly sortOrder: number;
}

export interface AddonDefinition {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly price: number;
  readonly icon: string;
  readonly sortOrder: number;
}

export const templates: readonly TemplateDefinition[] = [
  {
    slug: 'corporate-pro',
    title: 'سایت شرکتی حرفه‌ای',
    category: 'شرکتی',
    description: 'برای شرکت‌ها و مجموعه‌هایی که اعتبار برند، معرفی خدمات و دریافت سرنخ فروش برایشان اولویت دارد.',
    basePrice: 6_900_000,
    deliveryDays: 5,
    image: '/assets/ChatGPT Image Aug 26, 2026, 01_50_05 PM (2).png',
    highlights: ['معرفی خدمات و مزیت‌ها', 'درباره ما و اعتمادسازی', 'فرم درخواست مشاوره'],
    isPopular: true,
    sortOrder: 10,
  },
  {
    slug: 'shop-fast',
    title: 'فروشگاه اینترنتی سریع',
    category: 'فروشگاهی',
    description: 'شروع فروش آنلاین با ساختار استاندارد محصول، سبد خرید، سفارش و مسیر آماده برای اتصال درگاه پرداخت.',
    basePrice: 8_900_000,
    deliveryDays: 7,
    image: '/assets/ChatGPT Image Aug 26, 2026, 01_50_06 PM (4).png',
    highlights: ['کاتالوگ و صفحه محصول', 'سبد خرید و ثبت سفارش', 'آماده اتصال به درگاه'],
    isPopular: false,
    sortOrder: 20,
  },
  {
    slug: 'service-lead',
    title: 'سایت خدماتی جذب مشتری',
    category: 'خدماتی',
    description: 'برای کسب‌وکارهای خدماتی که تماس، ثبت درخواست و تبدیل بازدیدکننده به مشتری برایشان مهم است.',
    basePrice: 6_200_000,
    deliveryDays: 4,
    image: '/assets/ChatGPT Image Aug 26, 2026, 01_50_05 PM (3).png',
    highlights: ['معرفی خدمات', 'فرم ثبت درخواست', 'تماس سریع و واتساپ'],
    isPopular: false,
    sortOrder: 30,
  },
  {
    slug: 'clinic-care',
    title: 'سایت کلینیک و پزشکی',
    category: 'پزشکی',
    description: 'ساختار حرفه‌ای برای معرفی پزشکان، خدمات، محتوای تخصصی و دریافت درخواست نوبت از مراجعان.',
    basePrice: 7_900_000,
    deliveryDays: 6,
    image: '/assets/ChatGPT Image Aug 26, 2026, 01_50_05 PM (2).png',
    highlights: ['معرفی پزشکان', 'درخواست نوبت', 'مقالات و پرسش‌های متداول'],
    isPopular: false,
    sortOrder: 40,
  },
  {
    slug: 'estate-grid',
    title: 'سایت املاک مدرن',
    category: 'املاک',
    description: 'برای مشاوران و آژانس‌های املاک با ساختار معرفی فایل، دسته‌بندی، جزئیات ملک و تماس سریع.',
    basePrice: 8_400_000,
    deliveryDays: 7,
    image: '/assets/ChatGPT Image Aug 26, 2026, 01_50_06 PM (4).png',
    highlights: ['لیست فایل‌های ملکی', 'فیلتر اولیه', 'صفحه جزئیات ملک'],
    isPopular: false,
    sortOrder: 50,
  },
  {
    slug: 'company-minimal',
    title: 'سایت شرکتی مینیمال',
    category: 'شرکتی',
    description: 'انتخاب اقتصادی برای کسب‌وکارهایی که یک حضور آنلاین حرفه‌ای، سریع و بدون امکانات اضافه می‌خواهند.',
    basePrice: 5_400_000,
    deliveryDays: 3,
    image: '/assets/ChatGPT Image Aug 26, 2026, 01_50_05 PM (3).png',
    highlights: ['صفحات ضروری کسب‌وکار', 'ریسپانسیو کامل', 'فرم تماس'],
    isPopular: false,
    sortOrder: 60,
  },
] as const;

export const addons: readonly AddonDefinition[] = [
  {
    slug: 'extra-language',
    title: 'زبان اضافه',
    description: 'ساختار چندزبانه و آماده‌سازی نسخه دوم سایت با مسیرهای مستقل و اصول فنی مناسب سئو.',
    price: 2_400_000,
    icon: 'Languages',
    sortOrder: 10,
  },
  {
    slug: 'payment-gateway',
    title: 'درگاه پرداخت',
    description: 'آماده‌سازی و اتصال مسیر پرداخت آنلاین برای فروش محصول، خدمت یا دریافت پیش‌پرداخت.',
    price: 800_000,
    icon: 'CreditCard',
    sortOrder: 20,
  },
  {
    slug: 'sms-service',
    title: 'سرویس پیامک',
    description: 'اتصال سرویس پیامکی برای اعلان ثبت سفارش، وضعیت درخواست یا پیام‌های عملیاتی سایت.',
    price: 950_000,
    icon: 'MessageSquareText',
    sortOrder: 30,
  },
  {
    slug: 'starter-seo',
    title: 'سئوی پایه و فنی',
    description: 'تنظیم متاها، ساختار هدینگ، نقشه سایت، robots، اسکیما و زیرساخت فنی مناسب ایندکس شدن.',
    price: 1_250_000,
    icon: 'SearchCheck',
    sortOrder: 40,
  },
  {
    slug: 'priority-support',
    title: 'پشتیبانی ویژه',
    description: 'یک ماه پشتیبانی با اولویت بالاتر برای تغییرات ضروری، رفع اشکال و راهنمایی فنی.',
    price: 1_450_000,
    icon: 'Headphones',
    sortOrder: 50,
  },
  {
    slug: 'online-chat',
    title: 'چت آنلاین',
    description: 'راه‌اندازی ابزار گفت‌وگوی سریع با بازدیدکنندگان برای کاهش اصطکاک در مسیر تبدیل مشتری.',
    price: 550_000,
    icon: 'MessagesSquare',
    sortOrder: 60,
  },
] as const;
