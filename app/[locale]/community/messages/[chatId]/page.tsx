import ClientPage from './ClientPage';

export function generateStaticParams() {
  return [{ locale: 'en', chatId: '__shell__' }];
}

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
