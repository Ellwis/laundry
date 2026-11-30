'use client';

import { ArrowLeft, Loader2, LockKeyhole, Smartphone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { authService } from '@/services/auth.service';

interface Props { readonly nextPath: string; }

export function LoginForm({ nextPath }: Props) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const requestOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      const response = await authService.requestOtp({ phone });
      setDevCode(response.devCode);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطایی رخ داد.');
    } finally { setLoading(false); }
  };

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      await authService.verifyOtp({ phone, code });
      window.location.assign(nextPath.startsWith('/') ? nextPath : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطایی رخ داد.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-card">
      <div className="auth-card__head">
        <span className="eyebrow">ورود امن با شماره موبایل</span>
        <h1>{step === 'phone' ? 'ورود به حساب کاربری' : 'کد تأیید را وارد کنید'}</h1>
        <p>{step === 'phone' ? 'شماره موبایل خود را وارد کنید. اگر حسابی نداشته باشید، به‌صورت خودکار ساخته می‌شود.' : `کد ۵ رقمی ارسال‌شده به ${phone} را وارد کنید.`}</p>
      </div>

      {step === 'phone' ? (
        <form onSubmit={requestOtp} className="form-stack">
          <label className="form-field"><span>شماره موبایل</span><div className="input-with-icon"><Smartphone size={18} /><input dir="ltr" inputMode="numeric" autoComplete="tel" placeholder="09123456789" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 11))} /></div></label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn--primary btn--wide btn--large" disabled={loading || phone.length !== 11}>{loading ? <Loader2 className="spin" size={18} /> : <ArrowLeft size={18} />} دریافت کد ورود</button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="form-stack">
          <label className="form-field"><span>کد یکبار مصرف</span><input className="otp-input" dir="ltr" inputMode="numeric" autoComplete="one-time-code" placeholder="-----" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 5))} /></label>
          {devCode && <div className="dev-note">کد محیط توسعه: <b dir="ltr">{devCode}</b></div>}
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn--primary btn--wide btn--large" disabled={loading || code.length !== 5}>{loading ? <Loader2 className="spin" size={18} /> : <LockKeyhole size={18} />} ورود به حساب</button>
          <button type="button" className="link-button" onClick={() => { setStep('phone'); setCode(''); setError(undefined); }}>اصلاح شماره موبایل</button>
        </form>
      )}
    </div>
  );
}
