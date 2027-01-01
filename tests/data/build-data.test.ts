import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { buildData } from '../../scripts/build-data';
import { RANGE_IDS } from '@shared/schema';

const repoRoot = process.cwd();
const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'grandlinedle-data-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe('buildData', () => {
  it('generates ranges.json and all nine per-range files', () => {
    const outDir = makeTempDir();
    const result = buildData(repoRoot, outDir);
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.files.map((file) => file.file).sort()).toEqual(
      ['ranges.json', ...RANGE_IDS.map((id) => `range-${id}.json`)].sort(),
    );
    expect(readdirSync(outDir).sort()).toEqual(
      ['ranges.json', ...RANGE_IDS.map((id) => `range-${id}.json`)].sort(),
    );

    const ranges = JSON.parse(readFileSync(path.join(outDir, 'ranges.json'), 'utf8')) as {
      ranges: unknown[];
      arcs: unknown[];
    };
    expect(ranges.ranges).toHaveLength(9);
    expect(ranges.arcs.length).toBeGreaterThan(0);

    const latest = JSON.parse(
      readFileSync(path.join(outDir, 'range-elbaph-beyond.json'), 'utf8'),
    ) as {
      range: { id: string };
      characters: unknown[];
    };
    expect(latest.range.id).toBe('elbaph-beyond');
  });
});
