import type { UserProfile } from '@/types/user';

export const mockUsers: UserProfile[] = [
  {
    id: 'user-admin',
    phone: '09120000000',
    role: 'ADMIN',
    firstName: 'مدیر',
    lastName: 'سیستم',
    email: 'admin@example.com',
    businessName: 'رِدی سایت',
    createdAt: '2026-08-01T09:00:00.000Z',
  },
  {
    id: 'user-demo',
    phone: '09121111111',
    role: 'USER',
    firstName: 'سارا',
    lastName: 'امینی',
    email: 'sara@example.com',
    businessName: 'آژانس امینی',
    createdAt: '2026-08-10T08:30:00.000Z',
  },
  {
    id: 'user-kian',
    phone: '09123334444',
    role: 'USER',
    firstName: 'کیان',
    lastName: 'راد',
    email: 'kian@example.com',
    businessName: 'کلینیک راد',
    createdAt: '2026-08-14T10:10:00.000Z',
  },
];
