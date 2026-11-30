'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BedDouble,
  Check,
  Shirt,
  LoaderCircle,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  WashingMachine,
  Wind,
  Scissors,
  Palette,
} from 'lucide-react';

type Service = {
  id: string;
  name: string;
  description: string;
  category: string;
  basePrice: number;
  unit: string;
  image?: string | null;
};
type Address = { id: string; title: string; city: string; addressLine: string; isDefault: boolean };
type Line = { service: Service; quantity: number };

const toman = (amount: number) => `${new Intl.NumberFormat('fa-IR').format(amount)} تومان`;

const categoryMeta: Record<string, { label: string; icon: typeof Shirt; image?: string }> = {
  DRY_CLEANING: { label: 'خشکشویی', icon: Shirt },
  LAUNDRY: { label: 'لباسشویی', icon: WashingMachine },
  HOME_TEXTILE: { label: 'پتوها و ملحفه‌ها', icon: BedDouble, image: '/laundry-items/bedding.webp' },
  IRONING: { label: 'اتوکشی', icon: Wind, image: '/laundry-items/ironing.webp' },
  STAIN_REMOVAL: { label: 'لکه‌بری', icon: Sparkles, image: '/laundry-items/washing.webp' },
  TAILORING: { label: 'خیاطی و تعمیرات', icon: Scissors, image: '/laundry-items/folding.webp' },
  DYEING: { label: 'رنگرزی', icon: Palette, image: '/laundry-items/washing.webp' },
};

const categoryTabs = [
  { key: 'ALL', label: 'همه موارد' },
  { key: 'DRY_CLEANING', label: 'خشکشویی' },
  { key: 'HOME_TEXTILE', label: 'پتو و ملحفه' },
  { key: 'IRONING', label: 'اتوکشی' },
  { key: 'TAILORING', label: 'خیاطی و تعمیرات' },
  { key: 'DYEING', label: 'رنگرزی' },
];

export function OrderBuilder() {
  const [services, setServices] = useState<Service[]>([]);
  const [lines, setLines] = useState<Record<string, number>>({});
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [user, setUser] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [addressForm, setAddressForm] = useState({
    title: 'خانه',
    province: '',
    city: '',
    addressLine: '',
    postalCode: '',
  });
  const [pickupAt, setPickupAt] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/services').then((response) => response.json()),
      fetch('/api/addresses').then((response) => response.json()),
      fetch('/api/auth/me').then((response) => response.json()),
    ])
      .then(([serviceResponse, addressResponse, userResponse]) => {
        setServices(serviceResponse.data ?? []);
        setAddresses(addressResponse.data ?? []);
        setUser(Boolean(userResponse.data));
      })
      .catch(() => setError('دریافت اطلاعات با خطا مواجه شد. صفحه را دوباره بارگذاری کن.'))
      .finally(() => setLoading(false));
  }, []);

  const selected = useMemo(
    () =>
      services
        .filter((service) => (lines[service.id] ?? 0) > 0)
        .map((service) => ({ service, quantity: lines[service.id] ?? 0 })),
    [services, lines],
  );

  const subtotal = selected.reduce(
    (sum, line) => sum + line.service.basePrice * line.quantity,
    0,
  );
  const quoteItemsCount = selected
    .filter(({ service }) => service.basePrice === 0)
    .reduce((sum, line) => sum + line.quantity, 0);

  const visibleServices = services.filter(
    (service) => activeCategory === 'ALL' || service.category === activeCategory,
  );

  const setQuantity = (id: string, quantity: number) => {
    setLines((current) => ({ ...current, [id]: Math.max(0, Math.min(100, quantity)) }));
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      if (!user) throw new Error('برای ثبت سفارش ابتدا وارد حساب کاربری شو.');
      if (selected.length === 0) throw new Error('حداقل یک لباس یا خدمت انتخاب کن.');
      if (!pickupAt) throw new Error('زمان دریافت لباس را انتخاب کن.');

      let addressId = addresses.find((address) => address.isDefault)?.id ?? addresses[0]?.id;

      if (!addressId) {
        const addressResponse = await fetch('/api/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(addressForm),
        });
        const addressResult = await addressResponse.json();
        if (!addressResponse.ok) {
          throw new Error(addressResult.error?.message ?? 'ثبت آدرس انجام نشد.');
        }
        addressId = addressResult.data.id;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId,
          pickupAt: new Date(pickupAt).toISOString(),
          items: selected.map(({ service, quantity }) => ({
            serviceId: service.id,
            quantity,
          })),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message ?? 'ثبت سفارش انجام نشد.');
      }

      setSuccess(`سفارش ${result.data.orderNumber} با موفقیت ثبت شد.`);
      setLines({});
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای ناشناخته');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="loading-box">
        <LoaderCircle className="spin" /> در حال دریافت فهرست لباس‌ها و قیمت‌ها...
      </div>
    );
  }

  const groupedServices = Object.keys(categoryMeta)
    .map((key) => ({
      key,
      meta: categoryMeta[key],
      items: visibleServices.filter((service) => service.category === key),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="prices-page">
      <div className="prices-intro">
        <span className="eyebrow">لیست خدمات و قیمت‌ها</span>
        <h1>لباس‌هایت را انتخاب کن</h1>
        <p>تعداد هر مورد را مشخص کن؛ مبلغ سفارش به‌صورت خودکار محاسبه می‌شود.</p>
        <div className="prices-intro-meta">
          <span><Check size={15} /> قیمت شفاف و مشخص</span>
          <span><Check size={15} /> انتخاب تعداد دلخواه</span>
          <span><Check size={15} /> محاسبه لحظه‌ای سفارش</span>
        </div>
      </div>

      <div className="price-category-tabs" role="tablist" aria-label="دسته‌بندی خدمات">
        {categoryTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeCategory === tab.key}
            className={activeCategory === tab.key ? 'active' : ''}
            onClick={() => setActiveCategory(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {services.length === 0 ? (
        <div className="catalog-empty">
          <WashingMachine size={34} />
          <b>هنوز موردی برای نمایش ثبت نشده است.</b>
          <span>پس از اجرای دستور Seed، فهرست کامل لباس‌ها اینجا نمایش داده می‌شود.</span>
        </div>
      ) : (
        <div className="order-builder">
          <div className="catalog-column">
            {groupedServices.map(({ key, meta, items }) => {
              const Icon = meta.icon;
              return (
                <section className="price-group" key={key}>
                  <div className="price-group-heading">
                    <span className="service-icon"><Icon size={22} /></span>
                    <div>
                      <h2>{meta.label}</h2>
                      <p>{items.length.toLocaleString('fa-IR')} مورد برای انتخاب</p>
                    </div>
                  </div>
                  <div className="price-product-grid">
                    {items.map((service) => (
                      <article
                        className={`price-product-card ${(lines[service.id] ?? 0) > 0 ? 'is-selected' : ''}`}
                        key={service.id}
                      >
                        <div className="price-product-image">
                          {service.image ? (
                            <Image
                              src={service.image}
                              alt={service.name}
                              fill
                              sizes="(max-width: 700px) 45vw, (max-width: 1100px) 30vw, 220px"
                            />
                          ) : (
                            <Icon size={34} />
                          )}
                        </div>
                        <div className="price-product-content">
                          <h3>{service.name}</h3>
                          <p>{service.description}</p>
                          <div className="price-product-bottom">
                            <div className="price-product-price">
                              <strong>{service.basePrice > 0 ? toman(service.basePrice) : 'پس از بررسی'}</strong>
                              <small>{service.basePrice > 0 ? `برای هر ${service.unit}` : 'نیازمند استعلام'}</small>
                            </div>
                            <div className="quantity-control" aria-label={`تعداد ${service.name}`}>
                              <button
                                type="button"
                                aria-label={`کاهش تعداد ${service.name}`}
                                disabled={(lines[service.id] ?? 0) === 0}
                                onClick={() => setQuantity(service.id, (lines[service.id] ?? 0) - 1)}
                              >
                                <Minus size={14} />
                              </button>
                              <span>{(lines[service.id] ?? 0).toLocaleString('fa-IR')}</span>
                              <button
                                type="button"
                                aria-label={`افزایش تعداد ${service.name}`}
                                onClick={() => setQuantity(service.id, (lines[service.id] ?? 0) + 1)}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className="order-summary">
            <div className="summary-title">
              <ShoppingBag />
              <div>
                <b>خلاصه سفارش</b>
                <small>{selected.length.toLocaleString('fa-IR')} نوع مورد انتخاب شده</small>
              </div>
            </div>
            {selected.length === 0 ? (
              <p className="summary-empty">هنوز موردی انتخاب نکرده‌ای.</p>
            ) : (
              <div className="summary-lines">
                {selected.map(({ service, quantity }) => (
                  <div key={service.id}>
                    <span>{service.name} × {quantity.toLocaleString('fa-IR')}</span>
                    <b>{service.basePrice > 0 ? toman(service.basePrice * quantity) : 'استعلام'}</b>
                  </div>
                ))}
              </div>
            )}
            <div className="summary-total"><span>جمع خدمات قیمت‌دار</span><b>{toman(subtotal)}</b></div>
            {quoteItemsCount > 0 && (
              <div className="summary-total"><span>موارد نیازمند استعلام</span><b>{quoteItemsCount.toLocaleString('fa-IR')} عدد</b></div>
            )}
            <div className="summary-total"><span>هزینه دریافت و تحویل</span><b>پس از هماهنگی</b></div>
            <div className="summary-grand"><span>مبلغ تقریبی</span><b>{toman(subtotal)}</b></div>
            {!user && (
              <div className="login-hint">
                برای ثبت نهایی سفارش باید وارد حساب شوی. <Link href="/login">ورود / ثبت‌نام</Link>
              </div>
            )}
            <form onSubmit={submit} className="order-form">
              <h3><MapPin size={18} /> اطلاعات دریافت لباس</h3>
              {addresses.length === 0 && (
                <>
                  <label>عنوان آدرس<input required value={addressForm.title} onChange={(event) => setAddressForm({ ...addressForm, title: event.target.value })} /></label>
                  <div className="auth-name-row">
                    <label>استان<input required value={addressForm.province} onChange={(event) => setAddressForm({ ...addressForm, province: event.target.value })} /></label>
                    <label>شهر<input required value={addressForm.city} onChange={(event) => setAddressForm({ ...addressForm, city: event.target.value })} /></label>
                  </div>
                  <label>نشانی کامل<textarea required minLength={8} value={addressForm.addressLine} onChange={(event) => setAddressForm({ ...addressForm, addressLine: event.target.value })} /></label>
                  <label>کد پستی<input dir="ltr" value={addressForm.postalCode} onChange={(event) => setAddressForm({ ...addressForm, postalCode: event.target.value })} /></label>
                </>
              )}
              {addresses.length > 0 && (
                <p className="saved-address">
                  آدرس دریافت: {addresses.find((address) => address.isDefault)?.title ?? addresses[0]?.title}
                  {' — '}
                  {addresses.find((address) => address.isDefault)?.addressLine ?? addresses[0]?.addressLine}
                </p>
              )}
              <label>
                زمان دریافت لباس
                <input
                  required
                  type="datetime-local"
                  value={pickupAt}
                  onChange={(event) => setPickupAt(event.target.value)}
                  min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)}
                />
              </label>
              {error && <p className="form-error">{error}</p>}
              {success && <p className="form-success">{success} <Link href="/dashboard">مشاهده داشبورد</Link></p>}
              <button className="btn btn-primary btn-full" disabled={saving || selected.length === 0}>
                {saving ? <LoaderCircle className="spin" /> : <>ثبت سفارش <ArrowLeft size={17} /></>}
              </button>
            </form>
            <p className="summary-note">
              قیمت موارد دارای استعلام و هزینه دریافت و تحویل، پس از بررسی و هماهنگی نهایی می‌شود.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
