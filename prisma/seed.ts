import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

type CatalogItem = {
  slug: string;
  name: string;
  price: number;
  category: 'LAUNDRY' | 'DRY_CLEANING' | 'IRONING' | 'STAIN_REMOVAL' | 'TAILORING' | 'DYEING' | 'HOME_TEXTILE';
  description: string;
  image?: string;
};

const products: CatalogItem[] = [
  // Clothing prices copied from the supplied Love N Laundry price page.
  { slug: 'shirt', name: 'پیراهن', price: 300000, category: 'DRY_CLEANING', description: 'برای پیراهن‌هایی که به شست‌وشوی جداگانه و رسیدگی متناسب با جنس پارچه نیاز دارند.', image: '/laundry-items/shirt.png' },
  { slug: 'wool-shirt', name: 'پیراهن پشمی', price: 360000, category: 'DRY_CLEANING', description: 'برای پیراهن پشمی؛ روش رسیدگی با توجه به جنس و برچسب مراقبت لباس انتخاب می‌شود.', image: '/laundry-items/wool-shirt.png' },
  { slug: 'tshirt', name: 'تیشرت', price: 240000, category: 'DRY_CLEANING', description: 'شست‌وشوی تیشرت و لباس‌های روزمره.', image: '/laundry-items/tshirt.png' },
  { slug: 'fabric-trousers', name: 'شلوار پارچه‌ای', price: 300000, category: 'DRY_CLEANING', description: 'خشکشویی شلوار پارچه‌ای و رسیدگی به ظاهر مرتب آن.', image: '/laundry-items/fabric-trousers.png' },
  { slug: 'cotton-trousers', name: 'شلوار کتان', price: 210000, category: 'DRY_CLEANING', description: 'شست‌وشوی شلوار کتان با توجه به جنس پارچه.', image: '/laundry-items/trousers.png' },
  { slug: 'jeans', name: 'شلوار جین', price: 230000, category: 'DRY_CLEANING', description: 'شست‌وشوی شلوار جین با توجه به رنگ و جنس پارچه.', image: '/laundry-items/trousers.png' },
  { slug: 'suit', name: 'کت و شلوار ساده معمولی', price: 750000, category: 'DRY_CLEANING', description: 'برای کت‌وشلوار؛ روش رسیدگی با توجه به جنس و جزئیات لباس انتخاب می‌شود.', image: '/laundry-items/suit.png' },
  { slug: 'suit-vest', name: 'کت و شلوار و جلیقه', price: 950000, category: 'DRY_CLEANING', description: 'خشکشویی کت، شلوار و جلیقه به‌صورت یک دست لباس.', image: '/laundry-items/suit.png' },
  { slug: 'jacket', name: 'کت تک ساده', price: 450000, category: 'DRY_CLEANING', description: 'خشکشویی کت تک؛ مناسب لباس‌های رسمی و روزهای کاری.', image: '/laundry-items/jacket.png' },
  { slug: 'sport-jacket', name: 'کت تک کتان یا اسپرت', price: 450000, category: 'DRY_CLEANING', description: 'رسیدگی به کت‌های اسپرت و کتان با توجه به جنس پارچه.', image: '/laundry-items/jacket.png' },
  { slug: 'vest', name: 'جلیقه یا ژیله', price: 250000, category: 'DRY_CLEANING', description: 'خشکشویی جلیقه و ژیله، جدا از کت‌وشلوار.', image: '/laundry-items/vest.png' },
  { slug: 'tie', name: 'پاپیون و کراوات معمولی', price: 200000, category: 'DRY_CLEANING', description: 'رسیدگی به پاپیون و کراوات؛ نوع پارچه در انتخاب روش کار مهم است.', image: '/laundry-items/tie.png' },
  { slug: 'sweatshirt', name: 'دورس', price: 390000, category: 'DRY_CLEANING', description: 'شست‌وشوی دورس با توجه به جنس و ضخامت پارچه.', image: '/laundry-items/knit.png' },
  { slug: 'thin-knit', name: 'پلیور و بافت نازک', price: 380000, category: 'DRY_CLEANING', description: 'برای پلیور و بافت نازک که به رسیدگی متناسب با بافت نیاز دارد.', image: '/laundry-items/knit.png' },
  { slug: 'thick-knit', name: 'پلیور ضخیم و یقه اسکی', price: 410000, category: 'DRY_CLEANING', description: 'شست‌وشوی پلیور ضخیم و یقه‌اسکی با توجه به جنس لباس.', image: '/laundry-items/knit.png' },
  { slug: 'sweatshirt-zip', name: 'سویشرت', price: 390000, category: 'DRY_CLEANING', description: 'شست‌وشوی سویشرت برای استفاده دوباره در روزهای معمولی.', image: '/laundry-items/sweatshirt.png' },
  { slug: 'hoodie', name: 'هودی', price: 390000, category: 'DRY_CLEANING', description: 'شست‌وشوی هودی با توجه به جنس پارچه و جزئیات لباس.', image: '/laundry-items/hoodie.png' },
  { slug: 'spring-jacket', name: 'کاپشن بهاره', price: 550000, category: 'DRY_CLEANING', description: 'شست‌وشوی کاپشن بهاره؛ مناسب لباس‌های سبک‌تر.', image: '/laundry-items/spring-jacket.png' },
  { slug: 'puffer', name: 'پافر', price: 550000, category: 'DRY_CLEANING', description: 'شست‌وشوی پافر با توجه به جنس رویه و لایه داخلی آن.', image: '/laundry-items/puffer.png' },
  { slug: 'winter-coat', name: 'کاپشن زمستانی پفکی', price: 650000, category: 'DRY_CLEANING', description: 'رسیدگی به کاپشن زمستانی و لباس‌های ضخیم.', image: '/laundry-items/winter-coat.png' },

  // Bedding and household textile prices copied from the supplied full price table.
  { slug: 'single-blanket', name: 'پتو تک نفره', price: 230000, category: 'HOME_TEXTILE', description: 'شست‌وشوی پتوی یک‌نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'double-blanket', name: 'پتو ۲نفره', price: 270000, category: 'HOME_TEXTILE', description: 'شست‌وشوی پتوی دونفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'travel-blanket', name: 'پتو مسافرتی', price: 190000, category: 'HOME_TEXTILE', description: 'شست‌وشوی پتوی مسافرتی و سبک.', image: '/laundry-items/towels.webp' },
  { slug: 'single-bedspread', name: 'روتختی تک نفره', price: 290000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی یک‌نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'double-bedspread', name: 'روتختی ۲ نفره', price: 340000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی دونفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'single-down-bedspread', name: 'روتختی تک نفره پر', price: 400000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی پَر یک‌نفره.', image: '/laundry-items/towels.webp' },
  { slug: 'double-down-bedspread', name: 'روتختی ۲نفره پر', price: 590000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی پَر دونفره.', image: '/laundry-items/towels.webp' },
  { slug: 'single-sheet', name: 'ملفحه تک نفره', price: 130000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه یک‌نفره.', image: '/laundry-items/folding.webp' },
  { slug: 'double-sheet', name: 'ملحفه دو نفره', price: 170000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه دونفره.', image: '/laundry-items/folding.webp' },
  { slug: 'single-quilted-sheet', name: 'ملحفه ۲ طرفه پتویی تک نفره', price: 180000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه پتویی دوطرفه یک‌نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'double-quilted-sheet', name: 'ملحفه ۲ طرفه پتویی ۲ نفره', price: 220000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه پتویی دوطرفه دونفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'pillowcase', name: 'رو بالشی', price: 90000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روبالشی.', image: '/laundry-items/folding.webp' },

  // Services without a published fixed price remain quote-based.
  { slug: 'stain-removal', name: 'لکه‌بری تخصصی', price: 0, category: 'STAIN_REMOVAL', description: 'برای لکه‌های چربی، جوهر و موارد سرسخت؛ نوع لکه و جنس پارچه بررسی می‌شود و هزینه پیش از انجام کار اعلام خواهد شد.', image: '/laundry-items/washing.webp' },
  { slug: 'ironing', name: 'اتوکشی', price: 0, category: 'IRONING', description: 'اتوکشی لباس؛ هزینه با توجه به نوع و تعداد لباس‌ها اعلام می‌شود.', image: '/laundry-items/ironing.webp' },
  { slug: 'tailoring', name: 'خیاطی و تعمیر لباس', price: 0, category: 'TAILORING', description: 'برای کوتاهی، تنگ یا گشاد کردن و تعمیر لباس؛ جزئیات و هزینه پس از بررسی مشخص می‌شود.', image: '/laundry-items/folding.webp' },
  { slug: 'dyeing', name: 'رنگرزی', price: 0, category: 'DYEING', description: 'برای تغییر یا ترمیم رنگ لباس؛ امکان انجام کار و هزینه پس از بررسی مشخص می‌شود.', image: '/laundry-items/washing.webp' },
];

async function main() {
  for (const [index, item] of products.entries()) {
    const { price, ...serviceData } = item;

    await prisma.service.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        description: item.description,
        category: item.category,
        basePrice: price,
        image: item.image,
        unit: 'عدد',
        isActive: true,
        sortOrder: index,
      },
      create: {
        ...serviceData,
        basePrice: price,
        unit: 'عدد',
        sortOrder: index,
      },
    });
  }

  // Hide the previous generic quote-only blanket row; the full bedding price list is seeded above.
  await prisma.service.updateMany({ where: { slug: 'blanket' }, data: { isActive: false } });

  const adminPhone = process.env.ADMIN_PHONE;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPhone && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { phone: adminPhone },
      update: { passwordHash, role: 'ADMIN', isActive: true },
      create: {
        firstName: process.env.ADMIN_FIRST_NAME ?? 'مدیر',
        lastName: 'سیستم',
        phone: adminPhone,
        passwordHash,
        role: 'ADMIN',
      },
    });
  }
}

main().finally(async () => prisma.$disconnect());
