import ClientPage from './ClientPage';

export function generateStaticParams() {
  return [{ locale: 'en', userId: '__shell__' }];
}

export default function Page(props: any) {
  return <ClientPage {...props} />;
}
