import { setRequestLocale } from 'next-intl/server';
import ClientPage from './ClientPage';

export const revalidate = false;

export function generateStaticParams() {
  return [{ locale: 'en', slug: '__shell__' }];
}

export default async function Page({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ClientPage />;
}
