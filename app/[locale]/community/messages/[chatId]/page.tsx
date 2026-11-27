import { setRequestLocale } from 'next-intl/server';
import ClientPage from './ClientPage';

export const revalidate = false;

export function generateStaticParams() {
  return [{ locale: 'en', chatId: '__shell__' }];
}

export default async function Page({ params }: { params: Promise<{ locale: string; chatId: string }> }) {
  const { locale, chatId } = await params;
  setRequestLocale(locale);
  return <ClientPage initialChatId={chatId} />;
}
