import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { CharacterSchema } from '@shared/schema';
import {
  loadCharacters,
  validateCharacterRecord,
  validateData,
  type ValidationContext,
} from '../../scripts/validate-data';

const repoRoot = process.cwd();
const fixtures = path.join(repoRoot, 'tests', 'data', 'fixtures');

function fixture(name: string): unknown {
  return parse(readFileSync(path.join(fixtures, name), 'utf8'));
}

describe('data validation', () => {
  it('validates the repository data', () => {
    const result = validateData(repoRoot);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.data.ranges).toHaveLength(9);
    expect(result.data.arcs.length).toBeGreaterThan(0);
  });

  it('fails on a schema-corrupted character fixture', () => {
    const result = CharacterSchema.safeParse(fixture('corrupted-character.yaml'));
    expect(result.success).toBe(false);
  });

  it('fails on a character with a change before its debut range', () => {
    const loaded = validateData(repoRoot);
    const characterResult = CharacterSchema.safeParse(fixture('invalid-timeline.yaml'));
    expect(characterResult.success).toBe(true);
    if (!characterResult.success) return;

    const ctx: ValidationContext = {
      rangeIndex: (range) => loaded.data.ranges.findIndex((item) => item.id === range),
      rangesById: new Map(loaded.data.ranges.map((range) => [range.id, range])),
      arcsById: new Map(loaded.data.arcs.map((arc) => [arc.id, arc])),
      affiliationIds: new Set(loaded.data.affiliations.map((item) => item.id)),
      placesByPlace: new Map(loaded.data.places.map((place) => [place.place, place])),
    };
    const errors = validateCharacterRecord(characterResult.data, ctx, repoRoot);
    expect(errors.join('\n')).toContain('change must start after debut range');
  });

  it('refuses to load the corrupted fixture as a valid character file', () => {
    const errors: string[] = [];
    const characters = loadCharacters(repoRoot, errors);
    expect(errors).toEqual([]);
    expect(characters.every((character) => character.id !== 'broken-example')).toBe(true);
  });
});
