import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import {
  AffiliationsFileSchema,
  ArcsFileSchema,
  CharacterSchema,
  PlacesFileSchema,
  RANGE_IDS,
  RangesFileSchema,
  type Affiliation,
  type Arc,
  type Character,
  type DevilFruit,
  type Place,
  type Range,
  type RangeId,
  type Snapshot,
  type SnapshotPatch,
} from '@shared/schema';

export const PORTRAIT_SIZE = 400;
export const PORTRAIT_MAX_BYTES = 60 * 1024;

export interface LoadedData {
  ranges: Range[];
  arcs: Arc[];
  affiliations: Affiliation[];
  places: Place[];
  characters: Character[];
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  data: LoadedData;
}

export interface ValidationContext {
  rangeIndex: (range: RangeId) => number;
  rangesById: Map<RangeId, Range>;
  arcsById: Map<string, Arc>;
  affiliationIds: Set<string>;
  placesByPlace: Map<string, Place>;
}

export function rangeIndex(range: RangeId): number {
  return RANGE_IDS.indexOf(range);
}

function addZodIssues(
  errors: string[],
  label: string,
  issues: { path: PropertyKey[]; message: string }[],
) {
  for (const issue of issues) {
    const where = issue.path.length > 0 ? `${label}.${issue.path.map(String).join('.')}` : label;
    errors.push(`${where}: ${issue.message}`);
  }
}

function readYaml(rootDir: string, relativePath: string, errors: string[]): unknown {
  const fullPath = path.join(rootDir, relativePath);
  try {
    const raw = readFileSync(fullPath, 'utf8');
    return parse(raw);
  } catch (error) {
    errors.push(`${relativePath}: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

function validateDevilFruit(fruit: DevilFruit, label: string, errors: string[]) {
  if (fruit.subtype) {
    if (fruit.type === 'unknown') {
      errors.push(`${label}: undetermined fruit type cannot have subtype "${fruit.subtype}"`);
    } else if (fruit.subtype === 'special-paramecia' && fruit.type !== 'paramecia') {
      errors.push(`${label}: subtype special-paramecia requires type paramecia`);
    } else if (
      (fruit.subtype === 'ancient-zoan' ||
        fruit.subtype === 'mythical-zoan' ||
        fruit.subtype === 'artificial-zoan') &&
      fruit.type !== 'zoan'
    ) {
      errors.push(`${label}: subtype ${fruit.subtype} requires type zoan`);
    }
  }
}

function validateSnapshotFields(
  snapshot: Snapshot | SnapshotPatch,
  label: string,
  ctx: ValidationContext,
  errors: string[],
) {
  if (snapshot.affiliations !== undefined) {
    const seen = new Set<string>();
    let primaryCount = 0;
    for (const [index, affiliation] of snapshot.affiliations.entries()) {
      if (!ctx.affiliationIds.has(affiliation.id)) {
        errors.push(`${label}.affiliations[${index}]: unknown affiliation id "${affiliation.id}"`);
      }
      if (seen.has(affiliation.id)) {
        errors.push(
          `${label}.affiliations[${index}]: duplicate affiliation id "${affiliation.id}"`,
        );
      }
      seen.add(affiliation.id);
      if (affiliation.primary === true) primaryCount += 1;
    }
    if (snapshot.affiliations.length > 0 && primaryCount !== 1) {
      errors.push(
        `${label}.affiliations: exactly one primary is required when non-empty (got ${primaryCount})`,
      );
    }
  }

  if (snapshot.haki !== undefined) {
    const seen = new Set<string>();
    for (const haki of snapshot.haki) {
      if (seen.has(haki)) errors.push(`${label}.haki: duplicate haki type "${haki}"`);
      seen.add(haki);
    }
  }

  if (snapshot.devilFruits !== undefined) {
    for (const [index, fruit] of snapshot.devilFruits.entries()) {
      validateDevilFruit(fruit, `${label}.devilFruits[${index}]`, errors);
    }
  }

  if (snapshot.origin !== undefined) {
    if (snapshot.origin.place !== null) {
      const mapped = ctx.placesByPlace.get(snapshot.origin.place);
      if (!mapped) {
        errors.push(
          `${label}.origin.place: "${snapshot.origin.place}" is missing from places.yaml`,
        );
      } else if (mapped.region !== snapshot.origin.region) {
        errors.push(
          `${label}.origin: place "${snapshot.origin.place}" is mapped to ${mapped.region} in places.yaml, not ${snapshot.origin.region}`,
        );
      }
    }
  }
}

function normalizeAliasText(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function webpDimensions(buffer: Buffer): { width: number; height: number } | null {
  if (buffer.length < 30) return null;
  if (buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') {
    return null;
  }
  const chunk = buffer.toString('ascii', 12, 16);
  if (chunk === 'VP8X') {
    return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  }
  if (chunk === 'VP8 ') {
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === 'VP8L') {
    const bits = buffer.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

export function validateCharacterRecord(
  character: Character,
  ctx: ValidationContext,
  rootDir?: string,
): string[] {
  const errors: string[] = [];
  const label = `characters/${character.id}.yaml`;
  const debutIndex = ctx.rangeIndex(character.debut.range);

  const arc = ctx.arcsById.get(character.debut.arc);
  if (!arc) {
    errors.push(`${label}: debut.arc "${character.debut.arc}" does not exist in arcs.yaml`);
  } else {
    if (arc.range !== character.debut.range) {
      errors.push(
        `${label}: debut.range "${character.debut.range}" does not match arc "${arc.id}" range "${arc.range}"`,
      );
    }
    if (character.debut.chapter < arc.chapterFrom) {
      errors.push(`${label}: debut.chapter is before arc "${arc.id}" start`);
    }
    if (arc.chapterTo !== null && character.debut.chapter > arc.chapterTo) {
      errors.push(`${label}: debut.chapter is after arc "${arc.id}" end`);
    }
  }

  const range = ctx.rangesById.get(character.debut.range);
  if (range) {
    if (character.debut.chapter < range.chapterFrom) {
      errors.push(`${label}: debut.chapter is before range "${range.id}" start`);
    }
    if (range.chapterTo !== null && character.debut.chapter > range.chapterTo) {
      errors.push(`${label}: debut.chapter is after range "${range.id}" end`);
    }
    if (character.debut.episode !== undefined) {
      if (character.debut.episode < range.episodeFrom) {
        errors.push(`${label}: debut.episode is before range "${range.id}" episode start`);
      }
      if (range.episodeTo !== null && character.debut.episode > range.episodeTo) {
        errors.push(`${label}: debut.episode is after range "${range.id}" episode end`);
      }
    }
  }

  // Aliases: no duplicate visible variants; spoiler aliases cannot start before debut.
  const seenAliases = new Set<string>();
  for (const [index, alias] of character.aliases.entries()) {
    const text = typeof alias === 'string' ? alias : alias.text;
    const from = typeof alias === 'string' ? undefined : alias.from;
    const normalized = normalizeAliasText(text);
    if (seenAliases.has(normalized)) {
      errors.push(`${label}.aliases[${index}]: duplicate alias "${text}"`);
    }
    seenAliases.add(normalized);
    if (from !== undefined && ctx.rangeIndex(from) < debutIndex) {
      errors.push(`${label}.aliases[${index}]: spoiler alias starts before debut range`);
    }
  }

  // Facts: base snapshot and timeline changes.
  validateSnapshotFields(character.facts.base, `${label}.facts.base`, ctx, errors);
  let previousChangeIndex = debutIndex;
  const seenChangeFrom = new Set<RangeId>();
  for (const [index, change] of character.facts.changes.entries()) {
    const changeIndex = ctx.rangeIndex(change.from);
    if (changeIndex <= debutIndex) {
      errors.push(`${label}.facts.changes[${index}]: change must start after debut range`);
    }
    if (changeIndex <= previousChangeIndex) {
      errors.push(
        `${label}.facts.changes[${index}]: changes must be sorted strictly by range order`,
      );
    }
    if (seenChangeFrom.has(change.from)) {
      errors.push(`${label}.facts.changes[${index}]: duplicate change from "${change.from}"`);
    }
    seenChangeFrom.add(change.from);
    previousChangeIndex = changeIndex;
    if (Object.keys(change.set).length === 0) {
      errors.push(`${label}.facts.changes[${index}]: set must change at least one field`);
    }
    validateSnapshotFields(change.set, `${label}.facts.changes[${index}].set`, ctx, errors);
  }

  // Portraits: sorted from debut, exist with correct format/size, audit URL present.
  let previousPortraitIndex = -1;
  for (const [index, portrait] of character.portraits.entries()) {
    const portraitIndex = ctx.rangeIndex(portrait.from);
    if (portraitIndex < debutIndex) {
      errors.push(`${label}.portraits[${index}]: portrait before debut range`);
    }
    if (index === 0 && portrait.from !== character.debut.range) {
      errors.push(`${label}.portraits[0]: first portrait must start at debut range`);
    }
    if (portraitIndex <= previousPortraitIndex) {
      errors.push(`${label}.portraits[${index}]: portraits must be sorted with unique ranges`);
    }
    previousPortraitIndex = portraitIndex;

    const expectedFile = `${character.id}/${portrait.from}.webp`;
    if (portrait.file !== expectedFile) {
      errors.push(`${label}.portraits[${index}]: file must be "${expectedFile}"`);
    }
    if (!portrait.sourceUrl) {
      errors.push(`${label}.portraits[${index}]: sourceUrl is required`);
    }

    if (rootDir) {
      const fullPath = path.join(rootDir, 'public', 'portraits', portrait.file);
      if (!existsSync(fullPath)) {
        errors.push(`${label}.portraits[${index}]: missing file public/portraits/${portrait.file}`);
      } else {
        const buffer = readFileSync(fullPath);
        if (buffer.length > PORTRAIT_MAX_BYTES) {
          errors.push(
            `${label}.portraits[${index}]: file is ${buffer.length} bytes (max ${PORTRAIT_MAX_BYTES})`,
          );
        }
        const dimensions = webpDimensions(buffer);
        if (!dimensions) {
          errors.push(`${label}.portraits[${index}]: file is not a valid WebP image`);
        } else if (dimensions.width !== PORTRAIT_SIZE || dimensions.height !== PORTRAIT_SIZE) {
          errors.push(
            `${label}.portraits[${index}]: expected ${PORTRAIT_SIZE}x${PORTRAIT_SIZE}, got ${dimensions.width}x${dimensions.height}`,
          );
        }
      }
    }
  }

  return errors;
}

function validateGlobal(
  ranges: Range[],
  arcs: Arc[],
  affiliations: Affiliation[],
  places: Place[],
  errors: string[],
) {
  // Ranges
  const rangeIds = ranges.map((range) => range.id);
  if (rangeIds.join(',') !== RANGE_IDS.join(',')) {
    errors.push(`ranges.yaml: expected range order ${RANGE_IDS.join(', ')}`);
  }
  for (const [index, range] of ranges.entries()) {
    if (index === 0 && range.chapterFrom !== 1) {
      errors.push('ranges.yaml: first range must start at chapter 1');
    }
    if (index > 0) {
      const previous = ranges[index - 1];
      if (!previous) continue;
      if (previous.chapterTo === null) {
        errors.push('ranges.yaml: only the last range may be open-ended');
      } else if (range.chapterFrom !== previous.chapterTo + 1) {
        errors.push(`ranges.yaml: range "${range.id}" must start right after "${previous.id}"`);
      }
    }
    if (index < ranges.length - 1 && range.chapterTo === null) {
      errors.push(`ranges.yaml: range "${range.id}" cannot be open-ended before the last range`);
    }
    const expectedAnimeComplete = index < 8;
    if (range.animeComplete !== expectedAnimeComplete) {
      errors.push(`ranges.yaml: range "${range.id}" has wrong animeComplete flag`);
    }
    if (range.spoilerWarning !== !expectedAnimeComplete) {
      errors.push(`ranges.yaml: range "${range.id}" has wrong spoilerWarning flag`);
    }
  }
  const lastRange = ranges[ranges.length - 1];
  if (lastRange && lastRange.chapterTo !== null) {
    errors.push('ranges.yaml: last range must be open-ended (chapterTo: null)');
  }

  // Arcs
  const arcIds = new Set<string>();
  for (const [index, arc] of arcs.entries()) {
    if (arcIds.has(arc.id)) errors.push(`arcs.yaml: duplicate arc id "${arc.id}"`);
    arcIds.add(arc.id);
    if (index === 0 && arc.chapterFrom !== 1) {
      errors.push('arcs.yaml: first arc must start at chapter 1');
    }
    if (index > 0) {
      const previous = arcs[index - 1];
      if (!previous) continue;
      if (previous.chapterTo === null) {
        errors.push('arcs.yaml: only the last arc may be open-ended');
      } else if (arc.chapterFrom !== previous.chapterTo + 1) {
        errors.push(`arcs.yaml: arc "${arc.id}" must start right after "${previous.id}"`);
      }
    }
    if (index < arcs.length - 1 && arc.chapterTo === null) {
      errors.push(`arcs.yaml: arc "${arc.id}" cannot be open-ended before the last arc`);
    }
    const range = ranges.find((item) => item.id === arc.range);
    if (!range) {
      errors.push(`arcs.yaml: arc "${arc.id}" references unknown range "${arc.range}"`);
    } else {
      if (arc.chapterFrom < range.chapterFrom) {
        errors.push(`arcs.yaml: arc "${arc.id}" starts before its range`);
      }
      if (range.chapterTo === null) {
        if (arc.chapterTo !== null) {
          errors.push(`arcs.yaml: arc "${arc.id}" in an open range must be open-ended`);
        }
      } else if (arc.chapterTo === null || arc.chapterTo > range.chapterTo) {
        errors.push(`arcs.yaml: arc "${arc.id}" ends after its range`);
      }
    }
  }
  for (const range of ranges) {
    if (!arcs.some((arc) => arc.range === range.id)) {
      errors.push(`arcs.yaml: range "${range.id}" has no arcs`);
    }
  }

  // Controlled vocabularies
  const affiliationIds = new Set<string>();
  for (const affiliation of affiliations) {
    if (affiliationIds.has(affiliation.id)) {
      errors.push(`affiliations.yaml: duplicate id "${affiliation.id}"`);
    }
    affiliationIds.add(affiliation.id);
  }
  const placeNames = new Set<string>();
  for (const place of places) {
    if (placeNames.has(place.place)) {
      errors.push(`places.yaml: duplicate place "${place.place}"`);
    }
    placeNames.add(place.place);
  }
}

export function loadCharacters(rootDir: string, errors: string[]): Character[] {
  const dir = path.join(rootDir, 'data-src', 'characters');
  if (!existsSync(dir)) return [];
  const files = readdirSync(dir)
    .filter((file) => file.endsWith('.yaml'))
    .sort();
  const characters: Character[] = [];
  for (const file of files) {
    const label = `data-src/characters/${file}`;
    if (!statSync(path.join(dir, file)).isFile()) continue;
    const parsed = readYaml(rootDir, `data-src/characters/${file}`, errors);
    if (parsed === null) continue;
    const result = CharacterSchema.safeParse(parsed);
    if (!result.success) {
      addZodIssues(errors, label, result.error.issues);
      continue;
    }
    if (`${result.data.id}.yaml` !== file) {
      errors.push(`${label}: filename must match id "${result.data.id}.yaml"`);
    }
    characters.push(result.data);
  }
  return characters;
}

export function validateData(rootDir: string): ValidationResult {
  const errors: string[] = [];

  const rangesParsed = RangesFileSchema.safeParse(
    readYaml(rootDir, 'data-src/ranges.yaml', errors),
  );
  if (!rangesParsed.success)
    addZodIssues(errors, 'data-src/ranges.yaml', rangesParsed.error.issues);
  const ranges = rangesParsed.success ? rangesParsed.data : [];

  const arcsParsed = ArcsFileSchema.safeParse(readYaml(rootDir, 'data-src/arcs.yaml', errors));
  if (!arcsParsed.success) addZodIssues(errors, 'data-src/arcs.yaml', arcsParsed.error.issues);
  const arcs = arcsParsed.success ? arcsParsed.data : [];

  const affiliationsParsed = AffiliationsFileSchema.safeParse(
    readYaml(rootDir, 'data-src/affiliations.yaml', errors),
  );
  if (!affiliationsParsed.success) {
    addZodIssues(errors, 'data-src/affiliations.yaml', affiliationsParsed.error.issues);
  }
  const affiliations = affiliationsParsed.success ? affiliationsParsed.data : [];

  const placesParsed = PlacesFileSchema.safeParse(
    readYaml(rootDir, 'data-src/places.yaml', errors),
  );
  if (!placesParsed.success)
    addZodIssues(errors, 'data-src/places.yaml', placesParsed.error.issues);
  const places = placesParsed.success ? placesParsed.data : [];

  const characters = loadCharacters(rootDir, errors);

  if (ranges.length > 0 && arcs.length > 0 && affiliations.length > 0 && places.length > 0) {
    validateGlobal(ranges, arcs, affiliations, places, errors);
  }

  const ctx: ValidationContext = {
    rangeIndex,
    rangesById: new Map(ranges.map((range) => [range.id, range])),
    arcsById: new Map(arcs.map((arc) => [arc.id, arc])),
    affiliationIds: new Set(affiliations.map((affiliation) => affiliation.id)),
    placesByPlace: new Map(places.map((place) => [place.place, place])),
  };

  const seenCharacterIds = new Set<string>();
  for (const character of characters) {
    if (seenCharacterIds.has(character.id)) {
      errors.push(`characters/${character.id}.yaml: duplicate character id`);
    }
    seenCharacterIds.add(character.id);
    errors.push(...validateCharacterRecord(character, ctx, rootDir));
  }

  return {
    ok: errors.length === 0,
    errors,
    data: { ranges, arcs, affiliations, places, characters },
  };
}

function main() {
  const rootDir = fileURLToPath(new URL('..', import.meta.url));
  const result = validateData(rootDir);
  const { ranges, arcs, affiliations, places, characters } = result.data;
  const portraitCount = characters.reduce(
    (total, character) => total + character.portraits.length,
    0,
  );
  console.log('Data validation');
  console.log(
    `  ranges ${ranges.length} · arcs ${arcs.length} · affiliations ${affiliations.length} · places ${places.length} · characters ${characters.length} · portraits ${portraitCount}`,
  );
  if (!result.ok) {
    console.error(`\nFAIL — ${result.errors.length} problem(s):`);
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  console.log('\nPASS — data is valid.');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main();
}
