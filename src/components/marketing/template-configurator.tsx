'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, CreditCard, Languages, MessageSquareText, MessagesSquare, SearchCheck, Headphones, ArrowLeft, Clock3, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AddonDefinition, TemplateDefinition } from '@/data/catalog';
import { formatToman } from '@/lib/format';

const addonIcons = {
  Languages,
  CreditCard,
  MessageSquareText,
  MessagesSquare,
  SearchCheck,
  Headphones,
} as const;

interface Props {
  readonly templates: readonly TemplateDefinition[];
  readonly addons: readonly AddonDefinition[];
}

export function TemplateConfigurator({ templates, addons }: Props) {
  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState(templates[0]?.slug ?? '');
  const [selectedAddonSlugs, setSelectedAddonSlugs] = useState<string[]>([]);

  const selectedTemplate = templates.find((item) => item.slug === selectedTemplateSlug) ?? templates[0];
  const selectedAddons = addons.filter((item) => selectedAddonSlugs.includes(item.slug));
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.price, 0);
  const total = (selectedTemplate?.basePrice ?? 0) + addonsTotal;
  const checkoutHref = useMemo(() => {
    const query = new URLSearchParams();
    if (selectedTemplate) query.set('template', selectedTemplate.slug);
    if (selectedAddonSlugs.length) query.set('addons', selectedAddonSlugs.join(','));
    return `/checkout?${query.toString()}`;
  }, [selectedAddonSlugs, selectedTemplate]);

  const toggleAddon = (slug: string) => {
    setSelectedAddonSlugs((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);
  };

  if (!selectedTemplate) return null;

  return (
    <>
      <section className="marketing-section" id="templates">
        <div className="marketing-shell">
          <div className="section-heading section-heading--split">
            <div>
              <span className="eyebrow">مرحله اول؛ انتخاب ساختار مناسب</span>
              <h2>از صفر طراحی نکن؛ از یک پایه حرفه‌ای شروع کن</h2>
            </div>
            <p>هر قالب برای یک سناریوی واقعی کسب‌وکار آماده شده است. ساختار را انتخاب می‌کنی و ما رنگ، محتوا و جزئیات آن را برای برند تو شخصی‌سازی می‌کنیم.</p>
          </div>
          <div className="template-grid">
            {templates.map((template) => {
              const active = template.slug === selectedTemplate.slug;
              return (
                <button
                  type="button"
                  className={`template-card ${active ? 'template-card--active' : ''}`}
                  key={template.slug}
                  onClick={() => setSelectedTemplateSlug(template.slug)}
                  aria-pressed={active}
                >
                  <div className="template-card__image">
                    <Image src={template.image} alt={`پیش‌نمایش ${template.title}`} width={640} height={440} sizes="(max-width: 700px) 100vw, 33vw" />
                    {template.isPopular && <span className="template-card__popular">انتخاب پیشنهادی</span>}
                    {active && <span className="template-card__selected"><Check size={15} /> انتخاب شد</span>}
                  </div>
                  <div className="template-card__body">
                    <span>{template.category}</span>
                    <h3>{template.title}</h3>
                    <p>{template.description}</p>
                    <ul>
                      {template.highlights.map((item) => <li key={item}><Check size={14} /> {item}</li>)}
                    </ul>
                    <div className="template-card__meta">
                      <strong>{formatToman(template.basePrice)}</strong>
                      <span><Clock3 size={14} /> حدود {template.deliveryDays} روز کاری</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="marketing-section marketing-section--soft" id="customizer">
        <div className="marketing-shell">
          <div className="section-heading">
            <span className="eyebrow">مرحله دوم؛ ساخت سفارش</span>
            <h2>امکانات موردنیازت را اضافه کن، قیمت را همان لحظه ببین</h2>
            <p>قیمت پایه مشخص است و هر قابلیت هزینه مستقل دارد؛ بدون برآورد مبهم، بدون هزینه پنهان.</p>
          </div>
          <div className="configurator-layout">
            <div className="addon-grid">
              {addons.map((addon) => {
                const active = selectedAddonSlugs.includes(addon.slug);
                const Icon = addonIcons[addon.icon as keyof typeof addonIcons] ?? Check;
                return (
                  <button
                    type="button"
                    key={addon.slug}
                    className={`addon-card ${active ? 'addon-card--active' : ''}`}
                    onClick={() => toggleAddon(addon.slug)}
                    aria-pressed={active}
                  >
                    <span className="addon-card__icon"><Icon size={21} /></span>
                    <span className="addon-card__check"><Check size={14} /></span>
                    <strong>{addon.title}</strong>
                    <p>{addon.description}</p>
                    <b>+ {formatToman(addon.price)}</b>
                  </button>
                );
              })}
            </div>

            <aside className="price-card" aria-label="خلاصه سفارش">
              <span className="eyebrow">برآورد شفاف سفارش</span>
              <div className="price-card__template">
                <Image src={selectedTemplate.image} alt="" width={96} height={72} />
                <div><small>قالب انتخابی</small><strong>{selectedTemplate.title}</strong></div>
              </div>
              <div className="price-line"><span>قیمت پایه</span><strong>{formatToman(selectedTemplate.basePrice)}</strong></div>
              <div className="price-line"><span>امکانات اضافه</span><strong>{formatToman(addonsTotal)}</strong></div>
              <div className="price-total"><span>جمع سفارش</span><strong>{formatToman(total)}</strong></div>
              <div className="price-card__assurance">
                <ShieldCheck size={20} />
                <div><strong>بدون پرداخت در این مرحله</strong><span>جزئیات را بررسی می‌کنی و روش پرداخت را در مرحله بعد انتخاب می‌کنی.</span></div>
              </div>
              <Link className="btn btn--primary btn--wide" href={checkoutHref}>
                ادامه و انتخاب روش پرداخت <ArrowLeft size={18} />
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
