import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Adrina | آدرینا',
    short_name: 'آدرینا',
    description: siteConfig.description,
    lang: 'fa',
    dir: 'rtl',
    start_url: '/',
    display: 'standalone',
    background_color: '#F5F8FD',
    theme_color: '#0F172A',
  };
}
