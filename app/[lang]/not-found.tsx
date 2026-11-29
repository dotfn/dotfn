import type { Metadata } from 'next';
import { NOT_FOUND_META, NotFoundView } from '@/components/not-found-view';
import { getLocale } from '@/lib/i18n/server';

// notFound() thrown inside a page. Unmatched URLs are handled by app/global-not-found.tsx.
// Next.js already emits a single noindex robots tag for not-found; never set robots here.
export async function generateMetadata(): Promise<Metadata> {
  const t = NOT_FOUND_META[await getLocale()];
  return { title: { absolute: t.title }, description: t.description };
}

export default async function NotFound() {
  return <NotFoundView locale={await getLocale()} />;
}
