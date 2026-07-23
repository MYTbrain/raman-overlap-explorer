import {
  computeCrossCollectionMatches,
  type ComparisonPreset,
  type ComparisonSession,
  type MaterialCollection,
  type MaterialPhase,
  type PairwiseModeMatch,
  type RamanMode,
  type RamanSpectrum,
} from "./comparisonEngine";
import {
  TOLERANCE,
  bismuthCompounds,
  magnesiumCompounds,
  type Compound,
  type OverlapPair,
} from "./ramanData";
import { legacyMaterialEvidenceById } from "./thzEvidence";

const BISMUTH_IDS = [
  "bi-alpha-bi2o3",
  "bi-beta-bi2o3",
  "bi-gamma-bi2o3",
  "bi-bivo4",
  "bi-bifeo3",
  "bi-bi2s3",
  "bi-bi2te3",
  "bi-bi2se3",
] as const;

const MAGNESIUM_IDS = [
  "mg-mgco3",
  "mg-mgso4-7h2o",
  "mg-mg2sio4",
  "mg-mgal2o4",
  "mg-mgtio3",
  "mg-mgwo4",
  "mg-mgo",
] as const;

function extractElements(formula: string): string[] {
  const matches = formula.match(/[A-Z][a-z]?/g);
  const elements: string[] = matches ? matches.slice() : [];
  return elements.filter(
    (element, index) => elements.indexOf(element) === index,
  );
}

function adaptCompound(
  compound: Compound,
  id: string,
): { material: MaterialPhase; spectrum: RamanSpectrum } {
  const evidence = legacyMaterialEvidenceById.get(id);
  const modes: RamanMode[] = compound.modes.map((mode, index) => ({
    id: `${id}:mode:${index + 1}`,
    materialId: id,
    shiftCm1: mode.freq,
    symmetry: mode.symmetry,
    assignment: mode.assignment,
    evidenceType: evidence?.evidenceType ?? "reference",
    sourceId: evidence?.modeSourceId,
  }));

  return {
    material: {
      id,
      name: compound.name,
      formula: compound.formula,
      aliases: [],
      elements: extractElements(compound.formula),
      materialClass: [],
      phase: compound.structure,
      description: compound.description,
      collectionIds: compound.collectionIds,
    },
    spectrum: {
      id: `${id}:curated-modes`,
      materialId: id,
      label: evidence?.spectrumLabel ?? "Curated reference modes",
      modes,
      conditions: evidence?.conditions,
      evidenceType: evidence?.evidenceType ?? "reference",
      sourceIds: evidence?.ramanSourceIds ?? [],
    },
  };
}

const adaptedBismuth = bismuthCompounds.map((compound, index) =>
  adaptCompound(compound, BISMUTH_IDS[index]),
);
const adaptedMagnesium = magnesiumCompounds.map((compound, index) =>
  adaptCompound(compound, MAGNESIUM_IDS[index]),
);
const adaptedCorpus = [...adaptedBismuth, ...adaptedMagnesium];

export const biMgMaterialPhases = adaptedCorpus.map(({ material }) => material);
export const biMgSpectra = adaptedCorpus.map(({ spectrum }) => spectrum);
export const biMgModes = biMgSpectra.flatMap(({ modes }) => modes);

export const biMgMaterialById = new Map(
  biMgMaterialPhases.map((material) => [material.id, material]),
);

export const biMgMaterialIdByName = new Map(
  biMgMaterialPhases.map((material) => [material.name, material.id]),
);

export const biMgCollections = [
  {
    id: "bismuth",
    label: "Bismuth",
    seedLabels: [],
    materialIds: [...BISMUTH_IDS],
    unresolvedSeeds: [],
  },
  {
    id: "magnesium",
    label: "Magnesium",
    seedLabels: [],
    materialIds: [...MAGNESIUM_IDS],
    unresolvedSeeds: [],
  },
] satisfies MaterialCollection[];

export const biMgPreset = {
  id: "bi-mg",
  label: "Bi × Mg",
  kind: "cross-collection",
  collectionIds: ["bismuth", "magnesium"],
  defaultMaterialIds: [...BISMUTH_IDS, ...MAGNESIUM_IDS],
  defaultToleranceCm1: TOLERANCE,
} satisfies ComparisonPreset;

const maximumShiftCm1 = Math.max(...biMgModes.map(({ shiftCm1 }) => shiftCm1));

export const biMgDefaultSession = {
  presetId: biMgPreset.id,
  selectedMaterialIds: biMgPreset.defaultMaterialIds,
  activePair: [BISMUTH_IDS[0], MAGNESIUM_IDS[0]],
  toleranceCm1: TOLERANCE,
  minimumParticipants: 2,
  frequencyRangeCm1: [0, Math.ceil(maximumShiftCm1 / 50) * 50],
  propertyFilters: [],
  propertyFilterLogic: "all",
} satisfies ComparisonSession;

export function computeBiMgMatches(
  toleranceCm1 = TOLERANCE,
): PairwiseModeMatch[] {
  return computeCrossCollectionMatches(
    BISMUTH_IDS,
    MAGNESIUM_IDS,
    biMgModes,
    toleranceCm1,
  );
}

/**
 * Preserve the current Bi × Mg presentation and download contracts while the
 * UI is incrementally migrated to the neutral pairwise-match shape.
 */
export function projectBiMgMatch(match: PairwiseModeMatch): OverlapPair {
  const materialA = biMgMaterialById.get(match.materialAId);
  const materialB = biMgMaterialById.get(match.materialBId);

  if (!materialA || !materialB) {
    throw new Error(`Unknown material in pairwise match ${match.id}`);
  }

  return {
    materialAName: materialA.name,
    materialAFormula: materialA.formula,
    shiftACm1: match.modeA.shiftCm1,
    symmetryA: match.modeA.symmetry ?? "",
    assignmentA: match.modeA.assignment ?? "",
    materialBName: materialB.name,
    materialBFormula: materialB.formula,
    shiftBCm1: match.modeB.shiftCm1,
    symmetryB: match.modeB.symmetry ?? "",
    assignmentB: match.modeB.assignment ?? "",
    deltaCm1: match.deltaCm1,
    absoluteDeltaCm1: match.absoluteDeltaCm1,
  };
}

export function computeBiMgOverlaps(toleranceCm1 = TOLERANCE): OverlapPair[] {
  return computeBiMgMatches(toleranceCm1)
    .map(projectBiMgMatch)
    .sort(
      (left, right) =>
        left.materialAName.localeCompare(right.materialAName) ||
        left.shiftACm1 - right.shiftACm1,
    );
}
