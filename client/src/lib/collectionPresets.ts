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
  | "state"
  | "materialId"
  | "materialIds"
  | "candidateMaterialIds"
  | "rationale"
  | "sourceIds"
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

const resolvedFamily = (
  materialIds: readonly string[],
  rationale: string,
  sourceIds: readonly string[],
): CurationOverride => ({
  state: "resolved",
  materialId: materialIds[0],
  materialIds,
  rationale,
  sourceIds,
});

const curationOverrides: Readonly<
  Record<NeutralCollectionId, Readonly<Record<string, CurationOverride>>>
> = {
  "12d8ba7d": {
    Si: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.silicon,
        SCIENTIFIC_MATERIAL_IDS.amorphousSilicon,
      ],
      "Elemental silicon expands to separately identified crystalline and hydrogenated-amorphous Raman records; neither phase is treated as interchangeable with the other.",
      [
        "src-materials-project-mp-149",
        "src-silicon-parker-1967",
        "src-amorphous-silicon-lind-2011",
      ],
    ),
    "O₂Si": resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.quartz,
        SCIENTIFIC_MATERIAL_IDS.cristobalite,
        SCIENTIFIC_MATERIAL_IDS.coesite,
        SCIENTIFIC_MATERIAL_IDS.stishovite,
      ],
      "The SiO2 stoichiometry expands to distinct alpha-quartz, alpha-cristobalite, coesite, and stishovite phase records. Tridymite and amorphous silica remain omitted until an exact peak set with adequate provenance is curated.",
      [
        "src-quartz-rruff-r040031",
        "src-quartz-etchepare-1974",
        "src-cristobalite-rodgers-2003",
        "src-coesite-spray-2018",
        "src-stishovite-hemley-1986",
      ],
    ),
    Al: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.corundum,
        SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
      ],
      "The elemental aluminum seed is used as a documented family-expansion cue for two technologically important, phase-specific aluminum compounds: alpha-Al2O3 and wurtzite AlN.",
      ["src-corundum-kadleikova-2001", "src-aln-wang-2013"],
    ),
    Fe: resolvedFamily(
      [SCIENTIFIC_MATERIAL_IDS.hematite, SCIENTIFIC_MATERIAL_IDS.magnetite],
      "The elemental iron seed expands to separately identified hematite and magnetite oxide phases with experimentally reported Raman modes.",
      ["src-iron-oxides-chamritski-2005", "src-magnetite-shebanova-2003"],
    ),
    Mn: resolvedFamily(
      [SCIENTIFIC_MATERIAL_IDS.pyrolusite, SCIENTIFIC_MATERIAL_IDS.hausmannite],
      "The elemental manganese seed expands to separately identified pyrolusite and hausmannite oxide phases with experimentally reported Raman modes.",
      ["src-pyrolusite-villacorta-2019", "src-hausmannite-dubey-2015"],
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
    Zn: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.zinc,
        SCIENTIFIC_MATERIAL_IDS.zincOxide,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideSphalerite,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite,
      ],
      "The zinc seed retains ambient hcp Zn and expands to phase-specific wurtzite ZnO plus sphalerite and wurtzite ZnS records. The two ZnS polymorphs remain separate entries.",
      ["src-zinc-bolotin-2001", "src-zno-millot-2010", "src-zns-cheng-2009"],
    ),
    Al: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.corundum,
        SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
      ],
      "The aluminum seed expands to phase-specific alpha-Al2O3 and wurtzite AlN records with sourced Raman modes.",
      ["src-corundum-kadleikova-2001", "src-aln-wang-2013"],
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
    Al: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.corundum,
        SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
      ],
      "The aluminum seed expands to phase-specific alpha-Al2O3 and wurtzite AlN records with sourced Raman modes.",
      ["src-corundum-kadleikova-2001", "src-aln-wang-2013"],
    ),
    Cu: resolvedFamily(
      [SCIENTIFIC_MATERIAL_IDS.cuprite, SCIENTIFIC_MATERIAL_IDS.tenorite],
      "The copper seed expands to separately identified cuprite Cu2O and tenorite CuO phases; their oxidation states and Raman modes are not conflated.",
      ["src-cuprite-chang-2023", "src-tenorite-goldstein-1989"],
    ),
    Ga: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.betaGalliumOxide,
        SCIENTIFIC_MATERIAL_IDS.galliumNitride,
      ],
      "The gallium seed expands to monoclinic beta-Ga2O3 and wurtzite GaN, each with phase-specific experimental Raman modes.",
      ["src-beta-ga2o3-kranert-2016", "src-gan-xi-2019"],
    ),
    Zn: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.zinc,
        SCIENTIFIC_MATERIAL_IDS.zincOxide,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideSphalerite,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite,
      ],
      "The zinc seed reuses canonical hcp Zn and expands to phase-specific wurtzite ZnO plus sphalerite and wurtzite ZnS records.",
      ["src-zinc-bolotin-2001", "src-zno-millot-2010", "src-zns-cheng-2009"],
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
      candidateMaterialIds: [
        SCIENTIFIC_MATERIAL_IDS.diamond,
        SCIENTIFIC_MATERIAL_IDS.graphite,
      ],
      rationale:
        "Elemental carbon does not identify a polymorph. Cubic diamond and hexagonal graphite are available as sourced candidates, but the seed remains ambiguous and neither is silently auto-loaded.",
      sourceIds: [
        "src-diamond-rruff-r050204",
        "src-diamond-krishnan-1945",
        "src-graphite-nakamizo-1978",
      ],
    },
  },
  e14f067b: {
    Si: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.silicon,
        SCIENTIFIC_MATERIAL_IDS.amorphousSilicon,
      ],
      "The silicon seed reuses distinct crystalline and hydrogenated-amorphous silicon records so their Raman signatures are not conflated.",
      [
        "src-materials-project-mp-149",
        "src-silicon-parker-1967",
        "src-amorphous-silicon-lind-2011",
      ],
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
    FeS: resolvedFamily(
      [SCIENTIFIC_MATERIAL_IDS.troilite, SCIENTIFIC_MATERIAL_IDS.mackinawite],
      "The FeS seed expands to separately identified troilite and mackinawite phases. Their structures and reported Raman signatures are retained as distinct records.",
      ["src-troilite-zhou-2019", "src-mackinawite-bourdoiseau-2008"],
    ),
    Fe: resolvedFamily(
      [SCIENTIFIC_MATERIAL_IDS.hematite, SCIENTIFIC_MATERIAL_IDS.magnetite],
      "The iron seed expands to separately identified hematite and magnetite oxide phases with experimentally reported Raman modes.",
      ["src-iron-oxides-chamritski-2005", "src-magnetite-shebanova-2003"],
    ),
    NiS: resolvedFamily(
      [
        SCIENTIFIC_MATERIAL_IDS.alphaNickelSulfide,
        SCIENTIFIC_MATERIAL_IDS.betaNickelSulfide,
      ],
      "The NiS seed expands to distinct alpha and beta nickel monosulfide polymorphs using their experimentally reported diagnostic Raman bands.",
      ["src-nis-labossiere-1998"],
    ),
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
        record.state === "resolved"
          ? (record.materialIds ??
            (record.materialId ? [record.materialId] : []))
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
