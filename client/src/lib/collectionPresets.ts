import type { ComparisonPreset, MaterialCollection } from "./comparisonEngine";
import { biMgPreset } from "./biMgPreset";
import {
  SCIENTIFIC_CORPUS_CURATION_DATE,
  SCIENTIFIC_CORPUS_VERSION,
  SCIENTIFIC_MATERIAL_IDS,
  type SeedCurationRecord,
} from "./scientificCorpus";

export const collectionSeedLabels = {
  "12d8ba7d": [
    "O",
    "Si",
    "Al",
    "O₂",
    "Fe",
    "OSi",
    "H",
    "O₂Si",
    "Mg",
    "AlO",
    "FeO",
    "Mn",
    "NO₂",
    "Al₂Mg",
    "He",
    "MgO",
    "Fe₂",
    "Al₂O",
    "Mg₂O",
    "FeP₂",
    "MnN",
    "PSi",
    "Si₃",
    "FeN",
    "OP",
    "O₂P",
    "Mg₂",
    "FeMgN",
    "HeP",
    "Mn₂Si",
    "AlFeMn",
    "MnOSi",
    "Mn₂O",
    "AlFeO",
    "FeMgO",
    "HP₂",
    "FeNO",
    "AlPSi",
    "MgP₂",
  ],
  "499e563f": ["Zn", "Al", "H", "Zn₂", "H₂", "AlH₂", "HZn"],
  "86a2fa56": [
    "Al",
    "Cu",
    "Ga",
    "AlH₂",
    "Zn",
    "H₂",
    "AlH",
    "H",
    "Ga₂",
    "C",
    "C₂",
    "H₃",
  ],
  e14f067b: ["Si", "H₂", "H", "Fe₂Si", "Ni", "FeS", "Fe", "SSi₂", "Si₃", "NiS"],
} as const;

export type NeutralCollectionId = keyof typeof collectionSeedLabels;

type CurationOverride = Pick<
  SeedCurationRecord,
  "state" | "materialId" | "candidateMaterialIds" | "rationale" | "sourceIds"
>;

const resolved = (
  materialId: string,
  rationale: string,
  sourceIds: readonly string[],
): CurationOverride => ({
  state: "resolved",
  materialId,
  rationale,
  sourceIds,
});

const curationOverrides: Readonly<
  Record<NeutralCollectionId, Readonly<Record<string, CurationOverride>>>
> = {
  "12d8ba7d": {
    Si: resolved(
      SCIENTIFIC_MATERIAL_IDS.silicon,
      "Exact elemental formula mapped to ambient diamond-cubic crystalline silicon.",
      ["src-materials-project-mp-149", "src-silicon-parker-1967"],
    ),
    "O₂Si": resolved(
      SCIENTIFIC_MATERIAL_IDS.quartz,
      "Stoichiometry is equivalent to SiO2; the selected record is the explicitly identified low-temperature alpha-quartz phase.",
      ["src-quartz-rruff-r040031", "src-quartz-etchepare-1974"],
    ),
    O: {
      state: "excluded-with-reason",
      rationale:
        "An isolated atom has no molecular vibrational Raman mode; no condensed oxygen phase is implied by this seed.",
      sourceIds: [],
    },
    H: {
      state: "excluded-with-reason",
      rationale:
        "An isolated atom has no molecular vibrational Raman mode; the distinct H2 seed is curated separately where supplied.",
      sourceIds: [],
    },
    He: {
      state: "excluded-with-reason",
      rationale:
        "Monatomic helium has no molecular vibrational Raman mode in the scope of this seed corpus.",
      sourceIds: [],
    },
    OSi: {
      state: "ambiguous",
      rationale:
        "The stoichiometry can denote SiO, but the seed does not distinguish a gas-phase molecule from nonstoichiometric amorphous solid material.",
      sourceIds: [],
    },
    MgO: {
      state: "ambiguous",
      candidateMaterialIds: ["mg-mgo"],
      rationale:
        "The formula matches the legacy MgO record, but its listed modes are surface-activated while ideal bulk rock-salt MgO is first-order Raman inactive. It is not loaded until sample form and provenance are resolved.",
      sourceIds: ["src-legacy-bi-mg-raman"],
    },
  },
  "499e563f": {
    Zn: resolved(
      SCIENTIFIC_MATERIAL_IDS.zinc,
      "Exact elemental formula mapped to the ambient hexagonal close-packed zinc phase measured by Raman scattering.",
      ["src-zinc-bolotin-2001"],
    ),
    "H₂": resolved(
      SCIENTIFIC_MATERIAL_IDS.hydrogen,
      "Exact molecular formula mapped to experimentally measured molecular hydrogen gas.",
      ["src-hydrogen-lamperti-2023"],
    ),
    H: {
      state: "excluded-with-reason",
      rationale:
        "An isolated atom has no molecular vibrational Raman mode; the distinct H2 seed is curated separately.",
      sourceIds: [],
    },
  },
  "86a2fa56": {
    Zn: resolved(
      SCIENTIFIC_MATERIAL_IDS.zinc,
      "Exact elemental formula reuses the canonical ambient hexagonal zinc record.",
      ["src-zinc-bolotin-2001"],
    ),
    "H₂": resolved(
      SCIENTIFIC_MATERIAL_IDS.hydrogen,
      "Exact molecular formula reuses the canonical molecular hydrogen gas record.",
      ["src-hydrogen-lamperti-2023"],
    ),
    H: {
      state: "excluded-with-reason",
      rationale:
        "An isolated atom has no molecular vibrational Raman mode; the distinct H2 seed is curated separately.",
      sourceIds: [],
    },
    C: {
      state: "ambiguous",
      candidateMaterialIds: [SCIENTIFIC_MATERIAL_IDS.diamond],
      rationale:
        "Elemental carbon does not identify a polymorph. Cubic diamond is available as a sourced candidate, but graphite and other phases cannot be silently excluded.",
      sourceIds: ["src-diamond-rruff-r050204", "src-diamond-krishnan-1945"],
    },
  },
  e14f067b: {
    Si: resolved(
      SCIENTIFIC_MATERIAL_IDS.silicon,
      "Exact elemental formula reuses the canonical ambient diamond-cubic silicon record.",
      ["src-materials-project-mp-149", "src-silicon-parker-1967"],
    ),
    "H₂": resolved(
      SCIENTIFIC_MATERIAL_IDS.hydrogen,
      "Exact molecular formula reuses the canonical molecular hydrogen gas record.",
      ["src-hydrogen-lamperti-2023"],
    ),
    H: {
      state: "excluded-with-reason",
      rationale:
        "An isolated atom has no molecular vibrational Raman mode; the distinct H2 seed is curated separately.",
      sourceIds: [],
    },
  },
};

function defaultUnresolved(): CurationOverride {
  return {
    state: "unresolved",
    rationale:
      "No exact phase-specific Raman record with adequate provenance has been curated for this seed.",
    sourceIds: [],
  };
}

function curateCollection(
  collectionId: NeutralCollectionId,
): SeedCurationRecord[] {
  return collectionSeedLabels[collectionId].map((seedLabel, seedIndex) => ({
    collectionId,
    seedLabel,
    seedIndex,
    ...(curationOverrides[collectionId][seedLabel] ?? defaultUnresolved()),
    curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
    corpusVersion: SCIENTIFIC_CORPUS_VERSION,
  }));
}

export const collectionSeedCuration: readonly SeedCurationRecord[] = (
  Object.keys(collectionSeedLabels) as NeutralCollectionId[]
).flatMap(curateCollection);

function uniqueResolvedMaterialIds(
  records: readonly SeedCurationRecord[],
): string[] {
  return Array.from(
    new Set(
      records.flatMap((record) =>
        record.state === "resolved" && record.materialId
          ? [record.materialId]
          : [],
      ),
    ),
  );
}

export const neutralPresetMaterialIds = Object.fromEntries(
  (Object.keys(collectionSeedLabels) as NeutralCollectionId[]).map(
    (collectionId) => [
      collectionId,
      uniqueResolvedMaterialIds(
        collectionSeedCuration.filter(
          (record) => record.collectionId === collectionId,
        ),
      ),
    ],
  ),
) as Record<NeutralCollectionId, string[]>;

export const materialCollections = (
  Object.keys(collectionSeedLabels) as NeutralCollectionId[]
).map((collectionId) => {
  const curation = collectionSeedCuration.filter(
    (record) => record.collectionId === collectionId,
  );
  return {
    id: collectionId,
    label: collectionId,
    seedLabels: [...collectionSeedLabels[collectionId]],
    materialIds: [...neutralPresetMaterialIds[collectionId]],
    unresolvedSeeds: curation.flatMap((record) =>
      record.state === "unresolved" || record.state === "ambiguous"
        ? [record.seedLabel]
        : [],
    ),
    description:
      "Versioned seed collection with phase-specific resolved records and explicit curation states.",
  } satisfies MaterialCollection;
});

export const comparisonPresets = [
  {
    ...biMgPreset,
  },
  ...materialCollections.map(
    (collection) =>
      ({
        id: collection.id,
        label: collection.label,
        kind: "within-collection",
        collectionIds: [collection.id],
        defaultMaterialIds: [...collection.materialIds],
        defaultToleranceCm1: 15,
      }) satisfies ComparisonPreset,
  ),
  {
    id: "custom",
    label: "Custom",
    kind: "custom",
    collectionIds: [],
    defaultMaterialIds: [],
    defaultToleranceCm1: 15,
  },
] satisfies ComparisonPreset[];
