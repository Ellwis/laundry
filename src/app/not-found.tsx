import Link from 'next/link';
export default function NotFound(){return <main className="not-found"><span>404</span><h1>این صفحه پیدا نشد</h1><p>آدرس را بررسی کن یا به صفحه اصلی برگرد.</p><Link className="btn btn-primary" href="/">بازگشت به صفحه اصلی</Link></main>}
