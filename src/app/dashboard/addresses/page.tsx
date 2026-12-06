import { redirect } from 'next/navigation';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { AddressManager } from '@/components/dashboard/address-manager';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AddressesPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/dashboard/addresses');
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });

  return <>
    <SiteHeader />
    <main className="dashboard-main">
      <div className="container">
        <AddressManager initialAddresses={addresses} />
      </div>
    </main>
    <SiteFooter />
  </>;
}
