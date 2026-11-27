import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import PlaygroundPenClient from './ClientPage';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Nexus Playground Pen',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export function generateStaticParams() {
  return [{ locale: 'en', id: '__shell__' }];
}

export default async function PlaygroundPenPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <PlaygroundPenClient initialId={id} />;
}
