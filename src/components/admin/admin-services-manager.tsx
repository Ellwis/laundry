'use client';

import { useState } from 'react';
import { Pencil, Plus, Power, Trash2, X } from 'lucide-react';

type Service = {
  id: string; name: string; description: string; category: string; basePrice: number;
  unit: string; image: string | null; isActive: boolean; sortOrder: number;
  _count: { orderItems: number };
};

type ServiceForm = Omit<Service, 'id' | '_count'>;
const categories = [
  ['LAUNDRY', 'لباسشویی'], ['DRY_CLEANING', 'خشکشویی'], ['IRONING', 'اتوکشی'],
  ['STAIN_REMOVAL', 'لکه‌بری'], ['TAILORING', 'خیاطی'], ['DYEING', 'رنگرزی'], ['HOME_TEXTILE', 'منسوجات خانگی'],
] as const;
const emptyForm: ServiceForm = { name: '', description: '', category: 'DRY_CLEANING', basePrice: 0, unit: 'عدد', image: null, isActive: true, sortOrder: 0 };
const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;

export function AdminServicesManager({ initialServices }: { initialServices: Service[] }) {
  const [services, setServices] = useState(initialServices);
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function startCreate() { setEditingId(null); setForm(emptyForm); setError(''); setMessage(''); setShowForm(true); }
  function startEdit(service: Service) {
    setEditingId(service.id);
    setForm({ name: service.name, description: service.description, category: service.category, basePrice: service.basePrice, unit: service.unit, image: service.image, isActive: service.isActive, sortOrder: service.sortOrder });
    setError(''); setMessage(''); setShowForm(true);
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(editingId ? `/api/admin/services/${editingId}` : '/api/admin/services', {
        method: editingId ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, basePrice: Number(form.basePrice), sortOrder: Number(form.sortOrder) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'ذخیره خدمت انجام نشد.');
      setMessage(editingId ? 'خدمت ویرایش شد.' : 'خدمت جدید اضافه شد.');
      window.location.reload();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'خطای نامشخص'); }
    finally { setBusy(false); }
  }
  async function toggleActive(service: Service) {
    setBusy(true); setError('');
    try {
      const current = { name: service.name, description: service.description, category: service.category, basePrice: service.basePrice, unit: service.unit, image: service.image, sortOrder: service.sortOrder };
      const response = await fetch(`/api/admin/services/${service.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...current, isActive: !service.isActive }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'تغییر وضعیت انجام نشد.');
      setServices(items => items.map(item => item.id === service.id ? { ...item, isActive: !service.isActive } : item));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'خطای نامشخص'); }
    finally { setBusy(false); }
  }
  async function remove(service: Service) {
    if (!window.confirm(`خدمت «${service.name}» حذف شود؟`)) return;
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/admin/services/${service.id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'حذف خدمت انجام نشد.');
      setServices(items => items.filter(item => item.id !== service.id));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'خطای نامشخص'); }
    finally { setBusy(false); }
  }

  return <div className="admin-services">
    <div className="admin-service-toolbar"><div><strong>{services.length.toLocaleString('fa-IR')} خدمت</strong><span>خدمات فعال در سایت برای مشتریان قابل سفارش هستند.</span></div><button className="btn btn-primary" onClick={startCreate}><Plus size={17}/> افزودن خدمت</button></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {message && <p className="form-success">{message}</p>}
    {showForm && <form className="orders-panel admin-service-form" onSubmit={submit}>
      <div className="panel-heading"><div><h2>{editingId ? 'ویرایش خدمت' : 'افزودن خدمت جدید'}</h2><p>اطلاعات خدمت را وارد کنید.</p></div><button type="button" className="admin-icon-button" onClick={() => setShowForm(false)} aria-label="بستن"><X size={18}/></button></div>
      <div className="admin-service-fields">
        <label>نام خدمت<input required minLength={2} maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label>
        <label>دسته‌بندی<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>قیمت (تومان)<input required type="number" min="0" value={form.basePrice} onChange={e => setForm({ ...form, basePrice: Number(e.target.value) })}/></label>
        <label>واحد محاسبه<input required value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}/></label>
        <label>آدرس تصویر<input value={form.image ?? ''} onChange={e => setForm({ ...form, image: e.target.value || null })} placeholder="/laundry-items/..."/></label>
        <label>ترتیب نمایش<input type="number" min="0" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: Number(e.target.value) })}/></label>
        <label className="admin-service-description">توضیحات<textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/></label>
        <label className="admin-service-active"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })}/> نمایش و امکان سفارش در سایت</label>
      </div>
      <div className="admin-service-form-actions"><button className="btn btn-primary" disabled={busy}>{busy ? 'در حال ذخیره...' : 'ذخیره'}</button><button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>انصراف</button></div>
    </form>}
    <div className="admin-service-list">{services.map(service => <article className="orders-panel admin-service-item" key={service.id}>
      <div className="admin-service-item-main"><div><strong>{service.name}</strong><span>{categories.find(([key]) => key === service.category)?.[1] ?? service.category} · {service.unit}</span><small>{service.description || 'بدون توضیحات'}</small></div><b>{service.basePrice ? toman(service.basePrice) : 'توافقی'}</b></div>
      <div className="admin-service-item-actions"><span className={service.isActive ? 'admin-service-state is-active' : 'admin-service-state'}>{service.isActive ? 'فعال' : 'غیرفعال'} · {service._count.orderItems.toLocaleString('fa-IR')} سفارش</span><button className="admin-icon-button" disabled={busy} onClick={() => startEdit(service)} aria-label="ویرایش"><Pencil size={16}/></button><button className="admin-icon-button" disabled={busy} onClick={() => toggleActive(service)} aria-label={service.isActive ? 'غیرفعال کردن' : 'فعال کردن'}><Power size={16}/></button><button className="admin-icon-button danger" disabled={busy || service._count.orderItems > 0} onClick={() => remove(service)} aria-label="حذف" title={service._count.orderItems ? 'این خدمت در سفارش‌های قبلی استفاده شده و قابل حذف نیست.' : 'حذف خدمت'}><Trash2 size={16}/></button></div>
    </article>)}</div>
    {!services.length && <div className="orders-panel empty-orders">هنوز خدمتی ثبت نشده است.</div>}
  </div>;
}
