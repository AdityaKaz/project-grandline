import {
  RANGE_IDS,
  type Character,
  type PortraitVariant,
  type RangeId,
  type Snapshot,
  type SnapshotPatch,
} from '@shared/schema';

function cloneSnapshot(snapshot: Snapshot): Snapshot {
  return {
    gender: snapshot.gender,
    affiliations: snapshot.affiliations.map((affiliation) => ({ ...affiliation })),
    devilFruits: snapshot.devilFruits.map((fruit) => ({ ...fruit })),
    haki: [...snapshot.haki],
    bounty: snapshot.bounty,
    heightCm: snapshot.heightCm,
    origin: { ...snapshot.origin },
    status: snapshot.status,
  };
}

function applyPatch(base: Snapshot, patch: SnapshotPatch): Snapshot {
  const next = cloneSnapshot(base);
  if (patch.gender !== undefined) next.gender = patch.gender;
  if (patch.affiliations !== undefined) {
    next.affiliations = patch.affiliations.map((affiliation) => ({ ...affiliation }));
  }
  if (patch.devilFruits !== undefined) {
    next.devilFruits = patch.devilFruits.map((fruit) => ({ ...fruit }));
  }
  if (patch.haki !== undefined) next.haki = [...patch.haki];
  if (patch.bounty !== undefined) next.bounty = patch.bounty;
  if (patch.heightCm !== undefined) next.heightCm = patch.heightCm;
  if (patch.origin !== undefined) next.origin = { ...patch.origin };
  if (patch.status !== undefined) next.status = patch.status;
  return next;
}

/** Zero-based position of a story range in the locked range order. */
export function rangeIndex(range: RangeId): number {
  return RANGE_IDS.indexOf(range);
}

/** True when the character has debuted by the end of the chosen range. */
export function characterInRange(character: Character, range: RangeId): boolean {
  return rangeIndex(character.debut.range) <= rangeIndex(range);
}

/**
 * Resolve a character's facts at the end of `range`.
 * Starts from `facts.base` (facts at the end of the debut range) and applies
 * every change whose `from` range is at or before `range`, in story order.
 */
export function snapshotAt(character: Character, range: RangeId): Snapshot {
  const target = rangeIndex(range);
  let current = cloneSnapshot(character.facts.base);

  for (const change of character.facts.changes) {
    if (rangeIndex(change.from) <= target) {
      current = applyPatch(current, change.set);
    }
  }

  return current;
}

/** Last portrait variant visible at `range`, or null for the text-badge fallback. */
export function portraitAt(character: Character, range: RangeId): PortraitVariant | null {
  const target = rangeIndex(range);
  let visible: PortraitVariant | null = null;

  for (const variant of character.portraits) {
    if (rangeIndex(variant.from) <= target) {
      visible = variant;
    }
  }

  return visible;
}

/**
 * Count how many of the eight clue fields are known at `range`.
 * `unknown`/`null` values count as not known; zero bounty, no Haki and
 * confirmed no Devil Fruit count as known.
 */
export function knownFieldCount(character: Character, range: RangeId): number {
  const snapshot = snapshotAt(character, range);
  let known = 0;

  if (snapshot.gender !== 'unknown') known += 1;
  // An empty affiliation list is a deliberate "none" or "unknown" state per the
  // data model; only a populated list counts as a known affiliation clue here.
  if (snapshot.affiliations.length > 0) known += 1;
  if (
    snapshot.devilFruits.length === 0 ||
    snapshot.devilFruits.every((fruit) => fruit.type !== 'unknown')
  ) {
    known += 1;
  }
  known += 1; // haki: empty list means "None" (known)
  if (snapshot.bounty !== null) known += 1;
  if (snapshot.heightCm !== null) known += 1;
  if (snapshot.origin.region !== 'unknown') known += 1;
  known += 1; // firstArc is always known

  return known;
}
