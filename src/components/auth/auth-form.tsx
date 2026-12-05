'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, LoaderCircle, LockKeyhole, Smartphone, UserRound } from 'lucide-react';

type Mode = 'login' | 'register';
export function AuthForm({ mode, nextPath = '/dashboard' }: { mode: Mode; nextPath?: string }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isRegister = mode === 'register';
  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setLoading(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'عملیات انجام نشد.');
      window.location.assign(isRegister ? '/dashboard' : (nextPath.startsWith('/') ? nextPath : '/dashboard'));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'ارتباط با سرور برقرار نشد.'); }
    finally { setLoading(false); }
  }

  return <section className="auth-page"><div className="auth-panel"><Link href="/" className="auth-brand">آدرینا <span>لاندری</span></Link><span className="eyebrow">حساب کاربری آدرینا لاندری</span><h1>{isRegister ? 'به خانواده آدرینا خوش آمدی' : 'خوش برگشتی!'}</h1><p>{isRegister ? 'برای ثبت و پیگیری سفارش‌ها، حساب کاربری بساز.' : 'برای مشاهده سفارش‌ها و ادامه مسیر وارد حساب خودت شو.'}</p>
    <form className="auth-form" onSubmit={submit}>
      {isRegister && <div className="auth-name-row"><label>نام<input required minLength={2} autoComplete="given-name" value={form.firstName} onChange={(e)=>update('firstName',e.target.value)} placeholder="نام"/></label><label>نام خانوادگی<input required minLength={2} autoComplete="family-name" value={form.lastName} onChange={(e)=>update('lastName',e.target.value)} placeholder="نام خانوادگی"/></label></div>}
      <label>شماره موبایل<div className="auth-input"><Smartphone size={18}/><input required dir="ltr" inputMode="numeric" autoComplete="tel" maxLength={11} value={form.phone} onChange={(e)=>update('phone',e.target.value.replace(/\D/g,'').slice(0,11))} placeholder="09123456789"/></div></label>
      <label>رمز عبور<div className="auth-input"><LockKeyhole size={18}/><input required minLength={8} type="password" autoComplete={isRegister?'new-password':'current-password'} value={form.password} onChange={(e)=>update('password',e.target.value)} placeholder="حداقل ۸ کاراکتر"/></div></label>
      {error && <p className="form-error">{error}</p>}
      <button className="btn btn-primary btn-lg btn-full" disabled={loading}>{loading?<LoaderCircle className="spin" size={18}/>:<>{isRegister?'ساخت حساب کاربری':'ورود به حساب'} <ArrowLeft size={18}/></>}</button>
    </form><div className="auth-switch">{isRegister?'قبلاً ثبت‌نام کرده‌ای؟':'حساب کاربری نداری؟'} <Link href={isRegister?'/login':'/register'}>{isRegister?'وارد شو':'ثبت‌نام کن'}</Link></div>
    <div className="auth-secure"><UserRound size={16}/> رمز عبور شما به‌صورت امن ذخیره می‌شود.</div>
  </div><div className="auth-aside"><div><span className="aside-badge">LAUNDRY CARE</span><h2>تمیزی لباس‌هایت<br/>را به ما بسپار.</h2><p>ثبت سفارش آسان، دریافت از درب منزل و پیگیری آنلاین.</p></div></div></section>;
}
