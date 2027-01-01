/**
 * Single source of truth for all user-facing copy (English at launch).
 * Add a locale by copying this object shape; components always read via `t()`.
 */
export const en = {
  brand: {
    name: 'GrandLineDLE',
  },
  common: {
    skipToContent: 'Skip to content',
    homeLinkLabel: 'GrandLineDLE home',
  },
  home: {
    eyebrow: 'Unofficial fan project',
    title: 'GrandLineDLE',
    tagline: 'One daily character for every saga. Unlimited rounds. Unlimited guesses.',
    description:
      'A wanted-poster guessing game is being charted. The first playable build is on its way — until then, here is what is coming aboard.',
    statusBadge: 'Setting sail soon',
    featuresHeading: 'What is coming aboard',
    featureDaily: {
      title: 'Daily Challenge',
      body: 'The same character for everyone in your story range and difficulty. A new puzzle at 00:00 UTC.',
    },
    featureUnlimited: {
      title: 'Unlimited',
      body: 'Endless random characters drawn from the range you have reached. No guess limit and no round limit.',
    },
    featureRanges: {
      title: 'Nine story ranges',
      body: 'From East Blue to Elbaph & Beyond. Ranges 1–8 are anime-complete through Egghead; range 9 is manga-current.',
    },
    footerNote:
      'Unofficial fan project. Not affiliated with Eiichiro Oda, Shueisha, or Toei Animation.',
    footerRights:
      'One Piece and its characters are the property of their respective rights holders.',
  },
  notFound: {
    title: 'This page drifted off the Grand Line.',
    body: 'The page you were looking for is not on the map.',
    action: 'Back to home',
  },
} as const;

type DotPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${DotPaths<T[K]>}`;
}[keyof T & string];

export type MessageKey = DotPaths<typeof en>;
