import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import {
  RANGE_IDS,
  type Alias,
  type Arc,
  type Character,
  type Range,
  type RangeId,
  type Snapshot,
} from '@shared/schema';
import { portraitAt, rangeIndex, snapshotAt } from '@/game/snapshot';
import { validateData } from './validate-data';

export const RANGE_JSON_GZIP_FAIL_BYTES = 200 * 1024;
export const RANGE_JSON_GZIP_WARN_BYTES = Math.floor(RANGE_JSON_GZIP_FAIL_BYTES * 0.7);

export interface RangeCharacterEntry {
  id: string;
  name: string;
  shortName?: string;
  tier: Character['tier'];
  firstArc: string;
  aliases: { text: string; kind: NonNullable<Exclude<Alias, string>['kind']> }[];
  snapshot: Snapshot;
  portrait: string | null;
}

export interface RangeJsonFile {
  range: Range;
  characters: RangeCharacterEntry[];
}

export interface RangesJsonFile {
  ranges: Range[];
  arcs: Arc[];
}

export interface BuiltFile {
  file: string;
  bytes: number;
  gzipBytes: number;
}

export interface BuildResult {
  ok: boolean;
  errors: string[];
  files: BuiltFile[];
  warnings: string[];
}

function compareNames(a: Character, b: Character): number {
  if (a.name < b.name) return -1;
  if (a.name > b.name) return 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function resolvedAliases(character: Character, range: RangeId) {
  const target = rangeIndex(range);
  const aliases: RangeCharacterEntry['aliases'] = [];
  for (const alias of character.aliases) {
    if (typeof alias === 'string') {
      aliases.push({ text: alias, kind: 'alias' });
    } else if (alias.from === undefined || rangeIndex(alias.from) <= target) {
      aliases.push({ text: alias.text, kind: alias.kind ?? 'alias' });
    }
  }
  return aliases;
}

export function buildData(rootDir: string, outputDir?: string): BuildResult {
  const validation = validateData(rootDir);
  if (!validation.ok) {
    return { ok: false, errors: validation.errors, files: [], warnings: [] };
  }

  const { ranges, arcs, characters } = validation.data;
  const outDir = outputDir ?? path.join(rootDir, 'public', 'data');
  const errors: string[] = [];
  const warnings: string[] = [];
  const files: BuiltFile[] = [];

  const rangesJson: RangesJsonFile = { ranges, arcs };
  const outputs: { file: string; content: string; rangeFile: boolean }[] = [
    { file: 'ranges.json', content: JSON.stringify(rangesJson), rangeFile: false },
  ];

  for (const rangeId of RANGE_IDS) {
    const range = ranges.find((item) => item.id === rangeId);
    if (!range) continue;
    const rangeCharacters = characters
      .filter((character) => rangeIndex(character.debut.range) <= rangeIndex(rangeId))
      .sort(compareNames)
      .map<RangeCharacterEntry>((character) => {
        const entry: RangeCharacterEntry = {
          id: character.id,
          name: character.name,
          tier: character.tier,
          firstArc: character.debut.arc,
          aliases: resolvedAliases(character, rangeId),
          snapshot: snapshotAt(character, rangeId),
          portrait: portraitAt(character, rangeId)?.file ?? null,
        };
        if (character.shortName !== undefined) entry.shortName = character.shortName;
        return entry;
      });
    const rangeFile: RangeJsonFile = { range, characters: rangeCharacters };
    outputs.push({
      file: `range-${rangeId}.json`,
      content: JSON.stringify(rangeFile),
      rangeFile: true,
    });
  }

  for (const output of outputs) {
    const bytes = Buffer.byteLength(output.content, 'utf8');
    const gzipBytes = gzipSync(Buffer.from(output.content, 'utf8')).length;
    if (output.rangeFile) {
      if (gzipBytes > RANGE_JSON_GZIP_FAIL_BYTES) {
        errors.push(
          `${output.file}: ${gzipBytes} bytes gzipped exceeds budget ${RANGE_JSON_GZIP_FAIL_BYTES}`,
        );
      } else if (gzipBytes >= RANGE_JSON_GZIP_WARN_BYTES) {
        warnings.push(
          `${output.file}: ${gzipBytes} bytes gzipped is above the 70% warning threshold`,
        );
      }
    }
    files.push({ file: output.file, bytes, gzipBytes });
  }

  if (errors.length > 0) {
    return { ok: false, errors, files, warnings };
  }

  mkdirSync(outDir, { recursive: true });
  if (existsSync(outDir)) {
    for (const existing of readdirSync(outDir)) {
      if (existing === 'ranges.json' || /^range-.*\.json$/.test(existing)) {
        rmSync(path.join(outDir, existing));
      }
    }
  }
  for (const output of outputs) {
    writeFileSync(path.join(outDir, output.file), output.content, 'utf8');
  }

  return { ok: true, errors: [], files, warnings };
}

function main() {
  const rootDir = fileURLToPath(new URL('..', import.meta.url));
  const result = buildData(rootDir);
  if (!result.ok) {
    console.error('Data build failed:');
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  console.log('Data build');
  for (const file of result.files) {
    console.log(
      `  ${file.file.padEnd(36)} ${String(file.bytes).padStart(7)} B raw · ${String(file.gzipBytes).padStart(6)} B gzip`,
    );
  }
  for (const warning of result.warnings) console.warn(`  WARN ${warning}`);
  console.log('\nPASS — generated public/data files are within budget.');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main();
}
