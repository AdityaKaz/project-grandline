import { BrandMark } from '@/components/BrandMark';
import type { MessageKey } from '@/i18n/en';
import { t } from '@/i18n/t';

const features = [
  { number: '01', titleKey: 'home.featureDaily.title', bodyKey: 'home.featureDaily.body' },
  { number: '02', titleKey: 'home.featureUnlimited.title', bodyKey: 'home.featureUnlimited.body' },
  { number: '03', titleKey: 'home.featureRanges.title', bodyKey: 'home.featureRanges.body' },
] as const satisfies ReadonlyArray<{ number: string; titleKey: MessageKey; bodyKey: MessageKey }>;

export function HomePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <section
        aria-labelledby="hero-title"
        className="relative overflow-hidden rounded-2xl border border-ink/10 bg-parchment-light px-6 py-10 shadow-sm sm:px-12 sm:py-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full border-[10px] border-gold/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full border border-ocean/10"
        />

        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] text-gold-deep uppercase">
            {t('home.eyebrow')}
          </p>

          <div className="mt-4 flex items-center gap-4">
            <BrandMark className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
            <h1
              id="hero-title"
              className="font-display text-5xl leading-none tracking-wide text-ocean sm:text-6xl"
            >
              {t('home.title')}
            </h1>
          </div>

          <p className="mt-6 text-balance font-heading text-2xl leading-snug font-semibold text-ink sm:text-3xl">
            {t('home.tagline')}
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
            {t('home.description')}
          </p>

          <p className="mt-7 inline-flex items-center gap-2 rounded-full border border-gold-deep/30 bg-gold/15 px-4 py-2 text-sm font-semibold text-ink">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-crimson" />
            {t('home.statusBadge')}
          </p>
        </div>
      </section>

      <section aria-labelledby="features-title" className="mt-12">
        <h2
          id="features-title"
          className="font-heading text-sm font-bold tracking-[0.2em] text-ink-muted uppercase"
        >
          {t('home.featuresHeading')}
        </h2>

        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <li
              key={feature.number}
              className="rounded-xl border border-ink/10 bg-parchment-light p-6 shadow-sm"
            >
              <p className="font-heading text-sm font-bold tracking-widest text-gold-deep">
                {feature.number}
              </p>
              <h3 className="mt-2 font-heading text-xl font-semibold text-ocean">
                {t(feature.titleKey)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(feature.bodyKey)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
