import { describe, expect, it } from 'vitest';
import type { Character, Snapshot } from '@shared/schema';
import {
  characterInRange,
  knownFieldCount,
  portraitAt,
  rangeIndex,
  snapshotAt,
} from '@/game/snapshot';

const baseSnapshot: Snapshot = {
  gender: 'male',
  affiliations: [{ id: 'straw-hat-pirates', primary: true }],
  devilFruits: [{ name: 'Gomu Gomu no Mi', type: 'paramecia' }],
  haki: [],
  bounty: 30_000_000,
  heightCm: 174,
  origin: { region: 'east-blue', place: 'Foosha Village' },
  status: 'alive',
};

const luffy: Character = {
  id: 'monkey-d-luffy',
  name: 'Monkey D. Luffy',
  shortName: 'Luffy',
  aliases: ['Luffy', { text: 'Mugiwara', kind: 'epithet' }],
  tier: 'standard',
  debut: { chapter: 1, episode: 1, arc: 'romance-dawn', range: 'east-blue' },
  facts: {
    base: baseSnapshot,
    changes: [
      { from: 'arabasta-skypiea', set: { bounty: 100_000_000 } },
      { from: 'water7-thriller', set: { bounty: 300_000_000 } },
      { from: 'summit-war', set: { bounty: 400_000_000, haki: ['conqueror'] } },
      {
        from: 'fishman-dressrosa',
        set: {
          bounty: 500_000_000,
          haki: ['observation', 'armament', 'conqueror'],
          affiliations: [
            { id: 'straw-hat-pirates', primary: true },
            { id: 'straw-hat-grand-fleet' },
          ],
        },
      },
      { from: 'zou-wci', set: { bounty: 1_500_000_000 } },
      {
        from: 'wano',
        set: {
          devilFruits: [
            { name: 'Hito Hito no Mi, Model: Nika', type: 'zoan', subtype: 'mythical-zoan' },
          ],
        },
      },
      { from: 'egghead', set: { bounty: 3_000_000_000 } },
    ],
  },
  portraits: [
    { from: 'east-blue', file: 'monkey-d-luffy/east-blue.webp' },
    { from: 'fishman-dressrosa', file: 'monkey-d-luffy/fishman-dressrosa.webp' },
  ],
  sources: ['Manga ch. 1'],
  checkedAt: '2026-12-31',
};

const blackbeard: Character = {
  id: 'marshall-d-teach',
  name: 'Marshall D. Teach',
  shortName: 'Blackbeard',
  aliases: ['Blackbeard', 'Teach'],
  tier: 'standard',
  debut: { chapter: 223, arc: 'jaya', range: 'arabasta-skypiea' },
  facts: {
    base: {
      gender: 'male',
      affiliations: [{ id: 'blackbeard-pirates', primary: true }],
      devilFruits: [{ name: 'Yami Yami no Mi', type: 'logia' }],
      haki: [],
      bounty: null,
      heightCm: 344,
      origin: { region: 'grand-line', place: null },
      status: 'alive',
    },
    changes: [
      {
        from: 'summit-war',
        set: {
          devilFruits: [
            { name: 'Yami Yami no Mi', type: 'logia' },
            { name: 'Gura Gura no Mi', type: 'paramecia' },
          ],
        },
      },
    ],
  },
  portraits: [],
  sources: ['Manga ch. 223'],
  checkedAt: '2026-12-31',
};

describe('range helpers', () => {
  it('orders the locked ranges', () => {
    expect(rangeIndex('east-blue')).toBe(0);
    expect(rangeIndex('egghead')).toBe(7);
    expect(rangeIndex('elbaph-beyond')).toBe(8);
  });

  it('checks cumulative range membership', () => {
    expect(characterInRange(luffy, 'east-blue')).toBe(true);
    expect(characterInRange(blackbeard, 'east-blue')).toBe(false);
    expect(characterInRange(blackbeard, 'arabasta-skypiea')).toBe(true);
    expect(characterInRange(blackbeard, 'elbaph-beyond')).toBe(true);
  });
});

describe('snapshotAt', () => {
  it('resolves Luffy across all nine ranges', () => {
    expect(snapshotAt(luffy, 'east-blue').bounty).toBe(30_000_000);
    expect(snapshotAt(luffy, 'arabasta-skypiea').bounty).toBe(100_000_000);
    expect(snapshotAt(luffy, 'water7-thriller').bounty).toBe(300_000_000);
    expect(snapshotAt(luffy, 'summit-war').bounty).toBe(400_000_000);
    expect(snapshotAt(luffy, 'summit-war').haki).toEqual(['conqueror']);
    expect(snapshotAt(luffy, 'fishman-dressrosa').bounty).toBe(500_000_000);
    expect(snapshotAt(luffy, 'fishman-dressrosa').affiliations).toHaveLength(2);
    expect(snapshotAt(luffy, 'zou-wci').bounty).toBe(1_500_000_000);
    expect(snapshotAt(luffy, 'wano').devilFruits[0]?.subtype).toBe('mythical-zoan');
    expect(snapshotAt(luffy, 'egghead').bounty).toBe(3_000_000_000);
    expect(snapshotAt(luffy, 'elbaph-beyond').bounty).toBe(3_000_000_000);
  });

  it('gives Blackbeard his second fruit only from Summit War', () => {
    expect(snapshotAt(blackbeard, 'arabasta-skypiea').devilFruits).toHaveLength(1);
    expect(snapshotAt(blackbeard, 'water7-thriller').devilFruits).toHaveLength(1);
    expect(snapshotAt(blackbeard, 'summit-war').devilFruits.map((fruit) => fruit.type)).toEqual([
      'logia',
      'paramecia',
    ]);
    expect(snapshotAt(blackbeard, 'egghead').devilFruits).toHaveLength(2);
  });

  it('does not mutate the base snapshot', () => {
    const resolved = snapshotAt(luffy, 'egghead');
    resolved.affiliations.push({ id: 'marines' });
    expect(luffy.facts.base.affiliations).toHaveLength(1);
  });
});

describe('portraitAt', () => {
  it('returns the most recent visible portrait', () => {
    expect(portraitAt(luffy, 'east-blue')?.file).toBe('monkey-d-luffy/east-blue.webp');
    expect(portraitAt(luffy, 'summit-war')?.file).toBe('monkey-d-luffy/east-blue.webp');
    expect(portraitAt(luffy, 'fishman-dressrosa')?.file).toBe(
      'monkey-d-luffy/fishman-dressrosa.webp',
    );
  });

  it('returns null when no portrait exists', () => {
    expect(portraitAt(blackbeard, 'summit-war')).toBeNull();
  });
});

describe('knownFieldCount', () => {
  it('counts confirmed none/zero as known and unknown/null as not known', () => {
    const sparse: Character = {
      ...luffy,
      facts: {
        base: {
          gender: 'unknown',
          affiliations: [],
          devilFruits: [{ name: 'Unknown Fruit', type: 'unknown' }],
          haki: [],
          bounty: null,
          heightCm: null,
          origin: { region: 'unknown', place: null },
          status: 'unknown',
        },
        changes: [],
      },
    };
    // known: haki (empty = none), firstArc; devil fruit type is unknown.
    expect(knownFieldCount(sparse, 'east-blue')).toBe(2);
  });

  it('counts a zero bounty and no Devil Fruit as known', () => {
    const known: Character = {
      ...luffy,
      facts: {
        base: {
          ...baseSnapshot,
          devilFruits: [],
          bounty: 0,
        },
        changes: [],
      },
    };
    expect(knownFieldCount(known, 'east-blue')).toBe(8);
  });
});
