import { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import SearchClient from './SearchClient';

export const revalidate = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { optimizeSerpTitle } = await import('@/lib/utils/seoUtils');

  return {
    title: optimizeSerpTitle('Search Calculators & Developer Tools', locale, 'page'),
    description:
      'Search 350+ free online financial, math, health, and science calculators, PDF utilities, image tools, comparisons, and developer utilities on Nexus Calculator.',
    robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  };
}

export default async function SearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <SearchClient locale={locale} />;
}
