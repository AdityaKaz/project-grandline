import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/BrandMark';
import { t } from '@/i18n/t';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-start px-5 py-20 sm:px-8">
      <BrandMark className="h-12 w-12" />
      <p className="mt-6 font-heading text-sm font-bold tracking-[0.2em] text-gold-deep uppercase">
        404
      </p>
      <h1 className="mt-2 text-balance font-heading text-3xl leading-tight font-bold text-ink sm:text-4xl">
        {t('notFound.title')}
      </h1>
      <p className="mt-4 text-base text-ink-muted sm:text-lg">{t('notFound.body')}</p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-ocean px-5 py-3 font-semibold text-parchment-light no-underline transition-colors hover:bg-ocean-deep"
      >
        {t('notFound.action')}
      </Link>
    </div>
  );
}
