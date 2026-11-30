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
  { slug: 'shirt', name: 'پیراهن', price: 300000, category: 'DRY_CLEANING', description: 'خشکشویی تخصصی پیراهن با حفظ فرم و رنگ پارچه.', image: '/laundry-items/shirt.png' },
  { slug: 'wool-shirt', name: 'پیراهن پشمی', price: 360000, category: 'DRY_CLEANING', description: 'شست‌وشوی ملایم لباس‌های پشمی و حساس.', image: '/laundry-items/wool-shirt.png' },
  { slug: 'tshirt', name: 'تیشرت', price: 240000, category: 'DRY_CLEANING', description: 'شست‌وشوی استاندارد تیشرت و لباس روزمره.', image: '/laundry-items/tshirt.png' },
  { slug: 'fabric-trousers', name: 'شلوار پارچه‌ای', price: 300000, category: 'DRY_CLEANING', description: 'خشکشویی و اتوکشی شلوار پارچه‌ای.', image: '/laundry-items/fabric-trousers.png' },
  { slug: 'cotton-trousers', name: 'شلوار کتان', price: 210000, category: 'DRY_CLEANING', description: 'شست‌وشوی تخصصی شلوار کتان.', image: '/laundry-items/trousers.png' },
  { slug: 'jeans', name: 'شلوار جین', price: 230000, category: 'DRY_CLEANING', description: 'شست‌وشوی لباس جین با مراقبت از رنگ.', image: '/laundry-items/trousers.png' },
  { slug: 'suit', name: 'کت و شلوار ساده معمولی', price: 750000, category: 'DRY_CLEANING', description: 'خشکشویی کت و شلوار با حفظ ایستایی لباس.', image: '/laundry-items/suit.png' },
  { slug: 'suit-vest', name: 'کت و شلوار و جلیقه', price: 950000, category: 'DRY_CLEANING', description: 'خشکشویی کامل کت، شلوار و جلیقه.', image: '/laundry-items/suit.png' },
  { slug: 'jacket', name: 'کت تک ساده', price: 450000, category: 'DRY_CLEANING', description: 'خشکشویی کت تک و لباس رسمی.', image: '/laundry-items/jacket.png' },
  { slug: 'sport-jacket', name: 'کت تک کتان یا اسپرت', price: 450000, category: 'DRY_CLEANING', description: 'شست‌وشوی کت اسپرت و کتان.', image: '/laundry-items/jacket.png' },
  { slug: 'vest', name: 'جلیقه یا ژیله', price: 250000, category: 'DRY_CLEANING', description: 'خشکشویی جلیقه و ژیله.', image: '/laundry-items/vest.png' },
  { slug: 'tie', name: 'پاپیون و کراوات معمولی', price: 200000, category: 'DRY_CLEANING', description: 'تمیزکاری ملایم اکسسوری‌های پارچه‌ای.', image: '/laundry-items/tie.png' },
  { slug: 'sweatshirt', name: 'دورس', price: 390000, category: 'DRY_CLEANING', description: 'شست‌وشوی دورس با مراقبت از بافت.', image: '/laundry-items/knit.png' },
  { slug: 'thin-knit', name: 'پلیور و بافت نازک', price: 380000, category: 'DRY_CLEANING', description: 'شست‌وشوی ملایم لباس بافت نازک.', image: '/laundry-items/knit.png' },
  { slug: 'thick-knit', name: 'پلیور ضخیم و یقه اسکی', price: 410000, category: 'DRY_CLEANING', description: 'مراقبت تخصصی از بافت‌های ضخیم.', image: '/laundry-items/knit.png' },
  { slug: 'sweatshirt-zip', name: 'سویشرت', price: 390000, category: 'DRY_CLEANING', description: 'شست‌وشوی سویشرت و لباس روزمره.', image: '/laundry-items/sweatshirt.png' },
  { slug: 'hoodie', name: 'هودی', price: 390000, category: 'DRY_CLEANING', description: 'شست‌وشوی هودی با حفظ فرم و رنگ.', image: '/laundry-items/hoodie.png' },
  { slug: 'spring-jacket', name: 'کاپشن بهاره', price: 550000, category: 'DRY_CLEANING', description: 'شست‌وشوی کاپشن سبک.', image: '/laundry-items/spring-jacket.png' },
  { slug: 'puffer', name: 'پافر', price: 550000, category: 'DRY_CLEANING', description: 'شست‌وشوی تخصصی لباس‌های پف‌دار.', image: '/laundry-items/puffer.png' },
  { slug: 'winter-coat', name: 'کاپشن زمستانی پفکی', price: 650000, category: 'DRY_CLEANING', description: 'خشکشویی کاپشن زمستانی.', image: '/laundry-items/winter-coat.png' },

  // Bedding and household textile prices copied from the supplied full price table.
  { slug: 'single-blanket', name: 'پتو تک نفره', price: 230000, category: 'HOME_TEXTILE', description: 'شست‌وشوی پتو تک نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'double-blanket', name: 'پتو ۲نفره', price: 270000, category: 'HOME_TEXTILE', description: 'شست‌وشوی پتو دو نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'travel-blanket', name: 'پتو مسافرتی', price: 190000, category: 'HOME_TEXTILE', description: 'شست‌وشوی پتو مسافرتی.', image: '/laundry-items/towels.webp' },
  { slug: 'single-bedspread', name: 'روتختی تک نفره', price: 290000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی تک نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'double-bedspread', name: 'روتختی ۲ نفره', price: 340000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی دو نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'single-down-bedspread', name: 'روتختی تک نفره پر', price: 400000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی پر تک نفره.', image: '/laundry-items/towels.webp' },
  { slug: 'double-down-bedspread', name: 'روتختی ۲نفره پر', price: 590000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روتختی پر دو نفره.', image: '/laundry-items/towels.webp' },
  { slug: 'single-sheet', name: 'ملفحه تک نفره', price: 130000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه تک نفره.', image: '/laundry-items/folding.webp' },
  { slug: 'double-sheet', name: 'ملحفه دو نفره', price: 170000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه دو نفره.', image: '/laundry-items/folding.webp' },
  { slug: 'single-quilted-sheet', name: 'ملحفه ۲ طرفه پتویی تک نفره', price: 180000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه دو طرفه پتویی تک نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'double-quilted-sheet', name: 'ملحفه ۲ طرفه پتویی ۲ نفره', price: 220000, category: 'HOME_TEXTILE', description: 'شست‌وشوی ملحفه دو طرفه پتویی دو نفره.', image: '/laundry-items/bedding.webp' },
  { slug: 'pillowcase', name: 'رو بالشی', price: 90000, category: 'HOME_TEXTILE', description: 'شست‌وشوی روبالشی.', image: '/laundry-items/folding.webp' },

  // Services without a published fixed price remain quote-based.
  { slug: 'stain-removal', name: 'لکه‌بری تخصصی', price: 0, category: 'STAIN_REMOVAL', description: 'لکه‌بری چربی، جوهر و لکه‌های سخت؛ هزینه پس از بررسی لباس اعلام می‌شود.', image: '/laundry-items/washing.webp' },
  { slug: 'ironing', name: 'اتوکشی', price: 0, category: 'IRONING', description: 'اتوکشی دقیق با تجهیزات بخار صنعتی؛ هزینه بر اساس نوع لباس اعلام می‌شود.', image: '/laundry-items/ironing.webp' },
  { slug: 'tailoring', name: 'خیاطی و تعمیر لباس', price: 0, category: 'TAILORING', description: 'کوتاهی، تنگ و گشاد کردن و تعمیر لباس؛ هزینه پس از بررسی اعلام می‌شود.', image: '/laundry-items/folding.webp' },
  { slug: 'dyeing', name: 'رنگرزی', price: 0, category: 'DYEING', description: 'اصلاح و نوسازی رنگ لباس؛ هزینه نهایی پس از بررسی اعلام می‌شود.', image: '/laundry-items/washing.webp' },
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
