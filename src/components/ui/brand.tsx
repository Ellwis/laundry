import Link from 'next/link';
import { siteConfig } from '@/config/site';

export function Brand({ href = '/' }: { readonly href?: string }) {
  return (
    <Link href={href} className="brand" aria-label={`${siteConfig.name} - صفحه اصلی`}>
      <span className="brand__mark" aria-hidden="true">س</span>
      <span>{siteConfig.name}</span>
    </Link>
  );
}
