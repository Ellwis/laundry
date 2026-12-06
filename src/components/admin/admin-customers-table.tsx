'use client';

import { useMemo, useState } from 'react';
import { Search, UsersRound } from 'lucide-react';

type Customer = { id: string; firstName: string; lastName: string; phone: string; email: string | null; createdAt: Date; _count: { orders: number } };

export function AdminCustomersTable({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (!normalized) return customers;
    return customers.filter((customer) => [customer.firstName, customer.lastName, customer.phone, customer.email ?? ''].join(' ').toLocaleLowerCase().includes(normalized));
  }, [customers, query]);

  return (
    <section className="orders-panel admin-customers-panel">
      <div className="admin-table-toolbar">
        <div><h2>{filtered.length.toLocaleString('fa-IR')} از {customers.length.toLocaleString('fa-IR')} مشتری</h2><p>جست‌وجو بر اساس نام، شماره موبایل یا ایمیل</p></div>
        <label className="admin-table-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جست‌وجوی مشتری..." aria-label="جست‌وجوی مشتری" /><kbd>جست‌وجو</kbd></label>
      </div>
      {filtered.length === 0 ? <div className="admin-table-empty"><UsersRound size={28} /><strong>{customers.length ? 'مشتری‌ای با این مشخصات پیدا نشد.' : 'هنوز مشتری ثبت‌نام نکرده است.'}</strong><span>{customers.length ? 'عبارت جست‌وجو را تغییر بده.' : 'پس از ثبت‌نام مشتریان، فهرست آن‌ها اینجا نمایش داده می‌شود.'}</span></div> :
        <div className="data-table-wrap"><table className="data-table admin-customers-table">
          <thead><tr><th>نام مشتری</th><th>شماره موبایل</th><th>ایمیل</th><th>تعداد سفارش</th><th>تاریخ عضویت</th></tr></thead>
          <tbody>{filtered.map((customer) => <tr key={customer.id}>
            <td><strong>{[customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'تکمیل نشده'}</strong></td>
            <td dir="ltr">{customer.phone}</td><td dir="ltr">{customer.email ?? '-'}</td>
            <td><span className="admin-order-count">{customer._count.orders.toLocaleString('fa-IR')}</span></td>
            <td>{new Date(customer.createdAt).toLocaleDateString('fa-IR')}</td>
          </tr>)}</tbody>
        </table></div>}
    </section>
  );
}
