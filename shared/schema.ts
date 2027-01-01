import { z } from 'zod';

export const RANGE_IDS = [
  'east-blue',
  'arabasta-skypiea',
  'water7-thriller',
  'summit-war',
  'fishman-dressrosa',
  'zou-wci',
  'wano',
  'egghead',
  'elbaph-beyond',
] as const;

export type RangeId = (typeof RANGE_IDS)[number];

export const DIFFICULTY_IDS = ['standard', 'full'] as const;
export type Difficulty = (typeof DIFFICULTY_IDS)[number];

export const RangeIdSchema = z.enum(RANGE_IDS);
export const DifficultySchema = z.enum(DIFFICULTY_IDS);
export const GenderSchema = z.enum(['male', 'female', 'other', 'unknown']);
export const DevilFruitBaseSchema = z.enum(['paramecia', 'zoan', 'logia', 'unknown']);
export const DevilFruitSubtypeSchema = z.enum([
  'ancient-zoan',
  'mythical-zoan',
  'artificial-zoan',
  'special-paramecia',
]);
export const HakiTypeSchema = z.enum(['observation', 'armament', 'conqueror']);
export const RegionSchema = z.enum([
  'east-blue',
  'north-blue',
  'west-blue',
  'south-blue',
  'grand-line',
  'red-line',
  'unknown',
]);
export const StatusSchema = z.enum(['alive', 'deceased', 'unknown']);
export const TierSchema = z.enum(['standard', 'deep']);
export const AliasKindSchema = z.enum(['localization', 'romanization', 'epithet', 'alias']);

export const AffiliationRefSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    primary: z.boolean().optional(),
  })
  .strict();

export const DevilFruitSchema = z
  .object({
    name: z.string().min(1).nullable(),
    type: DevilFruitBaseSchema,
    subtype: DevilFruitSubtypeSchema.optional(),
    artificial: z.boolean().optional(),
  })
  .strict();

export const SnapshotFields = {
  gender: GenderSchema,
  affiliations: z.array(AffiliationRefSchema),
  devilFruits: z.array(DevilFruitSchema),
  haki: z.array(HakiTypeSchema),
  bounty: z.number().int().nonnegative().nullable(),
  heightCm: z.number().int().positive().nullable(),
  origin: z
    .object({
      region: RegionSchema,
      place: z.string().min(1).nullable(),
    })
    .strict(),
  status: StatusSchema,
} as const;

export const SnapshotSchema = z.object(SnapshotFields).strict();
export const SnapshotPatchSchema = z.object(SnapshotFields).partial().strict();

export const ChangeSchema = z
  .object({
    from: RangeIdSchema,
    set: SnapshotPatchSchema,
  })
  .strict();

export const PortraitVariantSchema = z
  .object({
    from: RangeIdSchema,
    file: z.string().min(1),
    sourceUrl: z.string().url().optional(),
  })
  .strict();

export const AliasSchema = z.union([
  z.string().min(1),
  z
    .object({
      text: z.string().min(1),
      kind: AliasKindSchema.optional(),
      from: RangeIdSchema.optional(),
    })
    .strict(),
]);

export const DebutSchema = z
  .object({
    chapter: z.number().int().positive(),
    episode: z.number().int().positive().optional(),
    arc: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    range: RangeIdSchema,
  })
  .strict();

export const CharacterSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(1),
    shortName: z.string().min(1).optional(),
    aliases: z.array(AliasSchema),
    tier: TierSchema,
    genderNote: z.string().min(1).optional(),
    debut: DebutSchema,
    facts: z
      .object({
        base: SnapshotSchema,
        changes: z.array(ChangeSchema),
      })
      .strict(),
    portraits: z.array(PortraitVariantSchema),
    notes: z.string().min(1).optional(),
    sources: z.array(z.string().min(1)).min(1),
    checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  })
  .strict();

export const RangeSchema = z
  .object({
    id: RangeIdSchema,
    displayName: z.string().min(1),
    chapterFrom: z.number().int().positive(),
    chapterTo: z.number().int().positive().nullable(),
    episodeFrom: z.number().int().positive(),
    episodeTo: z.number().int().positive().nullable(),
    animeComplete: z.boolean(),
    spoilerWarning: z.boolean(),
    blurb: z.string().min(1),
  })
  .strict();

export const ArcSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(1),
    chapterFrom: z.number().int().positive(),
    chapterTo: z.number().int().positive().nullable(),
    range: RangeIdSchema,
  })
  .strict();

export const AffiliationSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(1),
  })
  .strict();

export const PlaceSchema = z
  .object({
    place: z.string().min(1),
    region: RegionSchema,
  })
  .strict();

export const RangesFileSchema = z.array(RangeSchema).length(RANGE_IDS.length);
export const ArcsFileSchema = z.array(ArcSchema).min(1);
export const AffiliationsFileSchema = z.array(AffiliationSchema).min(1);
export const PlacesFileSchema = z.array(PlaceSchema).min(1);

export type AffiliationRef = z.infer<typeof AffiliationRefSchema>;
export type DevilFruit = z.infer<typeof DevilFruitSchema>;
export type DevilFruitBase = z.infer<typeof DevilFruitBaseSchema>;
export type DevilFruitSubtype = z.infer<typeof DevilFruitSubtypeSchema>;
export type HakiType = z.infer<typeof HakiTypeSchema>;
export type Region = z.infer<typeof RegionSchema>;
export type Gender = z.infer<typeof GenderSchema>;
export type Status = z.infer<typeof StatusSchema>;
export type Tier = z.infer<typeof TierSchema>;
export type AliasKind = z.infer<typeof AliasKindSchema>;
export type Snapshot = z.infer<typeof SnapshotSchema>;
export type SnapshotPatch = z.infer<typeof SnapshotPatchSchema>;
export type Change = z.infer<typeof ChangeSchema>;
export type PortraitVariant = z.infer<typeof PortraitVariantSchema>;
export type Alias = z.infer<typeof AliasSchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type Range = z.infer<typeof RangeSchema>;
export type Arc = z.infer<typeof ArcSchema>;
export type Affiliation = z.infer<typeof AffiliationSchema>;
export type Place = z.infer<typeof PlaceSchema>;
