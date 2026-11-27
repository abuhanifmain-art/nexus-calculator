import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import PlaygroundEmbedShell from './ClientPage';

export const revalidate = false;

export const metadata: Metadata = {
  title: 'Nexus Playground Pen - Embed',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export function generateStaticParams() {
  return [{ locale: 'en', id: '__shell__' }];
}

export default async function PlaygroundEmbedPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  return <PlaygroundEmbedShell initialId={id} />;
}
