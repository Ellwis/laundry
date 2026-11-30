'use client';

import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { userService } from '@/services/user.service';

interface Props { readonly profile: { firstName: string | null; lastName: string | null; email: string | null; businessName: string | null; phone: string }; }

export function ProfileForm({ profile }: Props) {
  const [values, setValues] = useState({ firstName: profile.firstName ?? '', lastName: profile.lastName ?? '', email: profile.email ?? '', businessName: profile.businessName ?? '' });
  const [loading, setLoading] = useState(false); const [success, setSuccess] = useState(false); const [error, setError] = useState<string>();
  const set = (key: keyof typeof values, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true); setError(undefined); setSuccess(false);
    try {
      await userService.updateProfile(values);
      setSuccess(true);
    } catch (err) { setError(err instanceof Error ? err.message : 'خطایی رخ داد.'); }
    finally { setLoading(false); }
  };
  return <form onSubmit={submit} className="profile-form form-grid"><label className="form-field"><span>نام</span><input value={values.firstName} onChange={(e) => set('firstName', e.target.value)} /></label><label className="form-field"><span>نام خانوادگی</span><input value={values.lastName} onChange={(e) => set('lastName', e.target.value)} /></label><label className="form-field"><span>شماره موبایل</span><input dir="ltr" value={profile.phone} disabled /></label><label className="form-field"><span>ایمیل</span><input dir="ltr" type="email" value={values.email} onChange={(e) => set('email', e.target.value)} /></label><label className="form-field form-field--full"><span>نام کسب‌وکار</span><input value={values.businessName} onChange={(e) => set('businessName', e.target.value)} /></label>{error && <p className="form-error form-field--full">{error}</p>}{success && <div className="notice notice--success form-field--full"><CheckCircle2 size={17} /> اطلاعات با موفقیت ذخیره شد.</div>}<div className="form-field--full"><button className="btn btn--primary" disabled={loading}>{loading ? <Loader2 size={17} className="spin" /> : <Save size={17} />} ذخیره تغییرات</button></div></form>;
}
