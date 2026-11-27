import type { Metadata } from 'next';
import PlaygroundPenClient from './ClientPage';

export const metadata: Metadata = {
  title: 'Nexus Playground Pen',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export function generateStaticParams() {
  return [{ locale: 'en', id: '__shell__' }];
}

export default async function PlaygroundPenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlaygroundPenClient initialId={id} />;
}
