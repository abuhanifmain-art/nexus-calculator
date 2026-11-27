import { setRequestLocale } from 'next-intl/server';
import ClientPage from './ClientPage';

export const revalidate = false;

export function generateStaticParams() {
  return [{ locale: 'en', userId: '__shell__' }];
}

export default async function Page({ params }: { params: Promise<{ locale: string; userId: string }> }) {
  const { locale, userId } = await params;
  setRequestLocale(locale);
  return <ClientPage initialUserId={userId} />;
}
