import type { Metadata } from 'next';
import PlaygroundEmbedShell from './ClientPage';

export const metadata: Metadata = {
  title: 'Nexus Playground Pen - Embed',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export function generateStaticParams() {
  return [{ locale: 'en', id: '__shell__' }];
}

export default async function PlaygroundEmbedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PlaygroundEmbedShell initialId={id} />;
}
