'use client';

import { useState, type FormEvent } from 'react';
import { Check, MapPin, Pencil, Plus, Star, Trash2, X } from 'lucide-react';

type Address = {
  id: string;
  title: string;
  province: string;
  city: string;
  addressLine: string;
  postalCode: string | null;
  isDefault: boolean;
};

type AddressForm = Omit<Address, 'id' | 'isDefault'> & { isDefault: boolean };
const emptyForm: AddressForm = {
  title: 'خانه',
  province: '',
  city: '',
  addressLine: '',
  postalCode: '',
  isDefault: false,
};

export function AddressManager({ initialAddresses }: { readonly initialAddresses: Address[] }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressForm>(emptyForm);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => {
    const response = await fetch('/api/addresses', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message ?? 'دریافت آدرس‌ها انجام نشد.');
    setAddresses(result.data);
  };

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, isDefault: addresses.length === 0 });
    setError('');
    setIsFormOpen(true);
  };

  const startEdit = (address: Address) => {
    setEditingId(address.id);
    setForm({
      title: address.title,
      province: address.province,
      city: address.city,
      addressLine: address.addressLine,
      postalCode: address.postalCode ?? '',
      isDefault: address.isDefault,
    });
    setError('');
    setIsFormOpen(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(editingId ? `/api/addresses/${editingId}` : '/api/addresses', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'ذخیره آدرس انجام نشد.');
      await refresh();
      setIsFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای نامشخص');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (address: Address) => {
    if (!window.confirm(`آدرس «${address.title}» حذف شود؟`)) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/addresses/${address.id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'حذف آدرس انجام نشد.');
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای نامشخص');
    } finally {
      setBusy(false);
    }
  };

  const makeDefault = async (address: Address) => {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/addresses/${address.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDefault: true }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'تغییر آدرس پیش‌فرض انجام نشد.');
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای نامشخص');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div><span>حساب کاربری</span><h1>مدیریت آدرس‌ها</h1><p>آدرس دریافت و تحویل لباس‌هایت را مدیریت کن.</p></div>
        <button type="button" className="btn btn--primary" onClick={startCreate}><Plus size={17} /> افزودن آدرس</button>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      {isFormOpen && (
        <section className="panel">
          <div className="panel-heading">
            <div><h2>{editingId ? 'ویرایش آدرس' : 'آدرس جدید'}</h2></div>
            <button type="button" className="icon-button" aria-label="بستن فرم" onClick={() => setIsFormOpen(false)}><X size={18} /></button>
          </div>
          <form onSubmit={submit} className="form-grid">
            <label className="form-field"><span>عنوان آدرس</span><input required minLength={2} maxLength={40} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
            <label className="form-field"><span>استان</span><input required minLength={2} maxLength={50} value={form.province} onChange={(event) => setForm({ ...form, province: event.target.value })} /></label>
            <label className="form-field"><span>شهر</span><input required minLength={2} maxLength={50} value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} /></label>
            <label className="form-field form-field--full"><span>نشانی کامل</span><textarea required minLength={8} maxLength={500} rows={3} value={form.addressLine} onChange={(event) => setForm({ ...form, addressLine: event.target.value })} /></label>
            <label className="form-field"><span>کد پستی</span><input dir="ltr" maxLength={10} value={form.postalCode ?? ''} onChange={(event) => setForm({ ...form, postalCode: event.target.value })} /></label>
            <label className="form-field form-field--full"><span><input type="checkbox" checked={form.isDefault} onChange={(event) => setForm({ ...form, isDefault: event.target.checked })} /> آدرس پیش‌فرض من باشد</span></label>
            <div className="form-field--full">
              <button className="btn btn--primary" disabled={busy}>{busy ? 'در حال ذخیره...' : <><Check size={16} /> ذخیره آدرس</>}</button>
              <button type="button" className="btn btn--secondary" onClick={() => setIsFormOpen(false)}>انصراف</button>
            </div>
          </form>
        </section>
      )}

      <div className="address-card-list">
        {addresses.map((address) => (
          <article className="panel" key={address.id}>
            <div className="panel-heading">
              <div><h2><MapPin size={18} /> {address.title}</h2>{address.isDefault && <span className="eyebrow"><Star size={14} /> آدرس پیش‌فرض</span>}</div>
              <div>
                <button type="button" className="icon-button" aria-label="ویرایش آدرس" disabled={busy} onClick={() => startEdit(address)}><Pencil size={17} /></button>
                <button type="button" className="icon-button" aria-label="حذف آدرس" disabled={busy} onClick={() => void remove(address)}><Trash2 size={17} /></button>
              </div>
            </div>
            <p>{address.province}، {address.city}</p>
            <p>{address.addressLine}</p>
            {address.postalCode && <small dir="ltr">{address.postalCode}</small>}
            {!address.isDefault && <button type="button" className="text-action" disabled={busy} onClick={() => void makeDefault(address)}>انتخاب به‌عنوان پیش‌فرض</button>}
          </article>
        ))}
        {addresses.length === 0 && <section className="panel"><p>هنوز آدرسی ثبت نکرده‌ای.</p><button type="button" className="btn btn--primary" onClick={startCreate}>افزودن اولین آدرس</button></section>}
      </div>
    </div>
  );
}
