import { Link, Outlet } from 'react-router-dom';
import { BrandMark } from '@/components/BrandMark';
import { t } from '@/i18n/t';

export function Layout() {
  return (
    <div className="bg-grain flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-ocean px-4 py-3 font-semibold text-parchment-light focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t('common.skipToContent')}
      </a>

      <header className="border-b border-ink/10">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-5 py-4 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-md text-ink no-underline"
            aria-label={t('common.homeLinkLabel')}
          >
            <BrandMark className="h-9 w-9 shrink-0" />
            <span className="font-display text-3xl leading-none tracking-wide">
              {t('brand.name')}
            </span>
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-ink/10">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-5 py-6 text-sm text-ink-muted sm:px-8">
          <p>{t('home.footerNote')}</p>
          <p>{t('home.footerRights')}</p>
        </div>
      </footer>
    </div>
  );
}
