/**
 * Generic, presentation-independent Raman comparison domain and algorithms.
 *
 * The engine intentionally works with stable material and mode identifiers. It
 * does not know about UI labels, colors, presets, or any particular material
 * family, so the same functions can support cross-collection and arbitrary
 * within-selection comparisons.
 */

export type RamanEvidenceType = "experimental" | "computed" | "reference";
export type PropertyEvidenceType = "experimental" | "computed" | "review";

export interface ExternalIdentifier {
  readonly scheme: string;
  readonly value: string;
  readonly url?: string;
}

export interface EvidenceSource {
  readonly id: string;
  readonly title: string;
  readonly kind?: "publication" | "database" | "repository" | "other";
  readonly authors?: readonly string[];
  readonly publicationYear?: number;
  readonly doi?: string;
  readonly permanentUrl?: string;
  readonly databaseName?: string;
  readonly retrievedAt?: string;
  readonly curationDate?: string;
  readonly corpusVersion?: string;
  readonly license?: string;
  readonly redistributionNotes?: string;
}

export interface MaterialPhase {
  readonly id: string;
  readonly name: string;
  readonly formula: string;
  readonly aliases: readonly string[];
  readonly elements: readonly string[];
  readonly materialClass: readonly string[];
  readonly phase?: string;
  readonly polymorph?: string;
  readonly crystalSystem?: string;
  readonly spaceGroup?: string;
  readonly structureIds?: readonly ExternalIdentifier[];
  readonly description?: string;
  readonly collectionIds: readonly string[];
}

export interface RamanMode {
  readonly id: string;
  readonly materialId: string;
  readonly shiftCm1: number;
  readonly uncertaintyCm1?: number;
  readonly relativeIntensity?: number;
  readonly fwhmCm1?: number;
  readonly symmetry?: string;
  readonly assignment?: string;
  readonly evidenceType: RamanEvidenceType;
  readonly sourceId?: string;
}

export interface RamanMeasurementConditions {
  readonly excitationWavelengthNm?: number;
  readonly temperatureK?: number;
  readonly pressureGPa?: number;
  readonly orientation?: string;
  readonly sampleForm?: string;
  readonly strainPercent?: number;
  readonly crystallinity?: string;
  readonly notes?: string;
}

export interface RamanSpectrum {
  readonly id: string;
  readonly materialId: string;
  readonly label?: string;
  readonly modes: readonly RamanMode[];
  readonly conditions?: RamanMeasurementConditions;
  readonly evidenceType: RamanEvidenceType;
  readonly sourceIds: readonly string[];
}

export interface MaterialCollection {
  readonly id: string;
  readonly label: string;
  readonly seedLabels: readonly string[];
  readonly materialIds: readonly string[];
  readonly unresolvedSeeds: readonly string[];
  readonly description?: string;
}

export type ComparisonPresetKind =
  | "cross-collection"
  | "within-collection"
  | "custom";

export interface ComparisonPreset {
  readonly id: string;
  readonly label: string;
  readonly kind: ComparisonPresetKind;
  readonly collectionIds: readonly string[];
  readonly defaultMaterialIds?: readonly string[];
  readonly defaultToleranceCm1?: number;
  readonly description?: string;
}

export interface NumericPropertyFilter {
  readonly kind: "numeric";
  readonly propertyType: string;
  readonly minimumValue?: number;
  readonly maximumValue?: number;
  readonly unit?: string;
}

export interface BooleanPropertyFilter {
  readonly kind: "boolean";
  readonly propertyType: string;
  readonly value: boolean;
}

export interface CategoricalPropertyFilter {
  readonly kind: "categorical";
  readonly propertyType: string;
  readonly values: readonly string[];
}

export type PropertyFilter =
  | NumericPropertyFilter
  | BooleanPropertyFilter
  | CategoricalPropertyFilter;

export type PropertyFilterLogic = "all" | "any";

export interface ElectrodynamicProperty {
  readonly id: string;
  readonly materialId: string;
  readonly propertyType: string;
  readonly numericValue?: number;
  readonly minimumValue?: number;
  readonly maximumValue?: number;
  readonly textValue?: string;
  readonly booleanValue?: boolean;
  readonly unit?: string;
  readonly temperatureK?: number;
  readonly measurementFrequencyHz?: number;
  readonly crystalDirection?: string;
  readonly evidenceType: PropertyEvidenceType;
  readonly sourceId?: string;
}

export type MaterialPair = readonly [materialAId: string, materialBId: string];

export interface ElectrodynamicAnnotationReference {
  readonly materialId: string;
  readonly propertyRecordIds: readonly string[];
}

export interface ComparisonSession {
  readonly presetId?: string;
  readonly selectedMaterialIds: readonly string[];
  readonly activePair?: MaterialPair;
  readonly toleranceCm1: number;
  readonly minimumParticipants: number;
  readonly frequencyRangeCm1: readonly [minimumCm1: number, maximumCm1: number];
  readonly propertyFilters: readonly PropertyFilter[];
  readonly propertyFilterLogic: PropertyFilterLogic;
}

export interface PairwiseModeMatch {
  readonly id: string;
  readonly materialAId: string;
  readonly materialBId: string;
  readonly modeA: RamanMode;
  readonly modeB: RamanMode;
  /** Signed as material A shift minus material B shift. */
  readonly deltaCm1: number;
  readonly absoluteDeltaCm1: number;
  readonly centerShiftCm1: number;
  readonly electrodynamicAnnotationReferences: readonly ElectrodynamicAnnotationReference[];
}

export interface PairwiseMatchSummary {
  readonly pair: MaterialPair;
  readonly materialAId: string;
  readonly materialBId: string;
  readonly matchCount: number;
  readonly minimumAbsoluteDeltaCm1: number;
  readonly maximumAbsoluteDeltaCm1: number;
  readonly matches: readonly PairwiseModeMatch[];
}

export interface SharedBandRepresentative {
  readonly materialId: string;
  readonly mode: RamanMode;
}

export interface SharedBand {
  readonly id: string;
  readonly centerShiftCm1: number;
  readonly minimumShiftCm1: number;
  readonly maximumShiftCm1: number;
  readonly spreadCm1: number;
  readonly participantCount: number;
  readonly totalSelectedMaterialCount: number;
  readonly participatingMaterialIds: readonly string[];
  readonly representatives: readonly SharedBandRepresentative[];
  readonly symmetries: readonly string[];
  readonly assignments: readonly string[];
  readonly sourceIds: readonly string[];
  readonly electrodynamicAnnotationReferences: readonly ElectrodynamicAnnotationReference[];
}

function compareText(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function compareNumber(left: number, right: number): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function stableUniqueStrings(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];

  for (const value of values) {
    if (!seen.has(value)) {
      seen.add(value);
      unique.push(value);
    }
  }

  return unique;
}

function unorderedPairKey(pair: MaterialPair): string {
  const [left, right] = pair;
  return left < right
    ? JSON.stringify([left, right])
    : JSON.stringify([right, left]);
}

function orientedPairKey(materialAId: string, materialBId: string): string {
  return JSON.stringify([materialAId, materialBId]);
}

function modeKey(mode: RamanMode): string {
  return JSON.stringify([mode.materialId, mode.id]);
}

function assertValidTolerance(toleranceCm1: number): void {
  if (!Number.isFinite(toleranceCm1) || toleranceCm1 < 0) {
    throw new RangeError("toleranceCm1 must be a finite, non-negative number");
  }
}

function assertValidMinimumParticipants(minimumParticipants: number): void {
  if (!Number.isInteger(minimumParticipants) || minimumParticipants < 2) {
    throw new RangeError(
      "minimumParticipants must be an integer of at least 2",
    );
  }
}

function compareModes(left: RamanMode, right: RamanMode): number {
  return (
    compareNumber(left.shiftCm1, right.shiftCm1) ||
    compareText(left.id, right.id)
  );
}

function indexModesByMaterial(
  modes: readonly RamanMode[],
): Map<string, RamanMode[]> {
  const result = new Map<string, RamanMode[]>();
  const seenModes = new Set<string>();

  for (const mode of modes) {
    if (!Number.isFinite(mode.shiftCm1)) {
      throw new RangeError(
        `Raman mode ${mode.id} for ${mode.materialId} has a non-finite shiftCm1`,
      );
    }

    const key = modeKey(mode);
    if (seenModes.has(key)) continue;
    seenModes.add(key);

    const materialModes = result.get(mode.materialId) ?? [];
    materialModes.push(mode);
    result.set(mode.materialId, materialModes);
  }

  for (const materialModes of Array.from(result.values())) {
    materialModes.sort(compareModes);
  }

  return result;
}

function stableUniquePairs(pairs: readonly MaterialPair[]): MaterialPair[] {
  const seen = new Set<string>();
  const result: MaterialPair[] = [];

  for (const pair of pairs) {
    if (pair[0] === pair[1]) continue;
    const key = unorderedPairKey(pair);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push([pair[0], pair[1]]);
  }

  return result;
}

/**
 * Generate N × (N - 1) / 2 pairs in first-occurrence selection order.
 * Duplicate material identifiers are ignored without mutating the input.
 */
export function generateUniqueMaterialPairs(
  materialIds: readonly string[],
): MaterialPair[] {
  const uniqueIds = stableUniqueStrings(materialIds);
  const pairs: MaterialPair[] = [];

  for (let left = 0; left < uniqueIds.length; left += 1) {
    for (let right = left + 1; right < uniqueIds.length; right += 1) {
      pairs.push([uniqueIds[left], uniqueIds[right]]);
    }
  }

  return pairs;
}

/**
 * Generate the rectangular left × right cross-collection pairs. If the same
 * material appears in both inputs, self-pairs and reverse duplicates are
 * omitted while the first encountered orientation is retained.
 */
export function generateCrossCollectionPairs(
  leftMaterialIds: readonly string[],
  rightMaterialIds: readonly string[],
): MaterialPair[] {
  const leftIds = stableUniqueStrings(leftMaterialIds);
  const rightIds = stableUniqueStrings(rightMaterialIds);
  const pairs: MaterialPair[] = [];

  for (const leftId of leftIds) {
    for (const rightId of rightIds) {
      pairs.push([leftId, rightId]);
    }
  }

  return stableUniquePairs(pairs);
}

/**
 * Compare the supplied material pairs. Pair order is retained; modes within a
 * pair are ordered by shift and then mode ID. A difference exactly equal to
 * the tolerance is a match.
 */
export function computePairwiseMatches(
  pairs: readonly MaterialPair[],
  modes: readonly RamanMode[],
  toleranceCm1: number,
): PairwiseModeMatch[] {
  assertValidTolerance(toleranceCm1);
  const modesByMaterial = indexModesByMaterial(modes);
  const matches: PairwiseModeMatch[] = [];

  for (const [materialAId, materialBId] of stableUniquePairs(pairs)) {
    const modesA = modesByMaterial.get(materialAId) ?? [];
    const modesB = modesByMaterial.get(materialBId) ?? [];

    for (const modeA of modesA) {
      for (const modeB of modesB) {
        const deltaCm1 = modeA.shiftCm1 - modeB.shiftCm1;
        const absoluteDeltaCm1 = Math.abs(deltaCm1);
        if (absoluteDeltaCm1 <= toleranceCm1) {
          matches.push({
            id: `pairwise:${JSON.stringify([
              materialAId,
              modeA.id,
              materialBId,
              modeB.id,
            ])}`,
            materialAId,
            materialBId,
            modeA,
            modeB,
            deltaCm1,
            absoluteDeltaCm1,
            centerShiftCm1: (modeA.shiftCm1 + modeB.shiftCm1) / 2,
            electrodynamicAnnotationReferences: [],
          });
        }
      }
    }
  }

  return matches;
}

export function computeCrossCollectionMatches(
  leftMaterialIds: readonly string[],
  rightMaterialIds: readonly string[],
  modes: readonly RamanMode[],
  toleranceCm1: number,
): PairwiseModeMatch[] {
  return computePairwiseMatches(
    generateCrossCollectionPairs(leftMaterialIds, rightMaterialIds),
    modes,
    toleranceCm1,
  );
}

export function computeWithinSelectionMatches(
  selectedMaterialIds: readonly string[],
  modes: readonly RamanMode[],
  toleranceCm1: number,
): PairwiseModeMatch[] {
  return computePairwiseMatches(
    generateUniqueMaterialPairs(selectedMaterialIds),
    modes,
    toleranceCm1,
  );
}

/** Group matches for top-pair displays, ordered by count and first appearance. */
export function summarizePairwiseMatches(
  matches: readonly PairwiseModeMatch[],
): PairwiseMatchSummary[] {
  type MutableSummary = {
    pair: MaterialPair;
    materialAId: string;
    materialBId: string;
    firstIndex: number;
    matches: PairwiseModeMatch[];
  };

  const summaries = new Map<string, MutableSummary>();

  matches.forEach((match, index) => {
    const key = orientedPairKey(match.materialAId, match.materialBId);
    const summary = summaries.get(key) ?? {
      pair: [match.materialAId, match.materialBId],
      materialAId: match.materialAId,
      materialBId: match.materialBId,
      firstIndex: index,
      matches: [],
    };
    summary.matches.push(match);
    summaries.set(key, summary);
  });

  return Array.from(summaries.values())
    .sort(
      (left, right) =>
        right.matches.length - left.matches.length ||
        left.firstIndex - right.firstIndex,
    )
    .map((summary) => {
      const absoluteDeltas = summary.matches.map(
        (match) => match.absoluteDeltaCm1,
      );
      return {
        pair: summary.pair,
        materialAId: summary.materialAId,
        materialBId: summary.materialBId,
        matchCount: summary.matches.length,
        minimumAbsoluteDeltaCm1: Math.min(...absoluteDeltas),
        maximumAbsoluteDeltaCm1: Math.max(...absoluteDeltas),
        matches: summary.matches,
      };
    });
}

function chooseRepresentatives(
  windowModes: readonly RamanMode[],
  materialOrder: readonly string[],
): SharedBandRepresentative[] {
  const modesByMaterial = new Map<string, RamanMode[]>();
  for (const mode of windowModes) {
    const materialModes = modesByMaterial.get(mode.materialId) ?? [];
    materialModes.push(mode);
    modesByMaterial.set(mode.materialId, materialModes);
  }

  let center =
    (windowModes[0].shiftCm1 + windowModes[windowModes.length - 1].shiftCm1) /
    2;
  let previousKey: string | undefined;
  let representatives: SharedBandRepresentative[] = [];
  const maximumIterations = windowModes.length * windowModes.length + 4;

  for (let iteration = 0; iteration < maximumIterations; iteration += 1) {
    representatives = materialOrder.flatMap((materialId) => {
      const candidates = modesByMaterial.get(materialId);
      if (!candidates?.length) return [];

      const mode = [...candidates].sort(
        (left, right) =>
          compareNumber(
            Math.abs(left.shiftCm1 - center),
            Math.abs(right.shiftCm1 - center),
          ) || compareModes(left, right),
      )[0];
      return [{ materialId, mode }];
    });

    const key = JSON.stringify(
      representatives.map(({ materialId, mode }) => [materialId, mode.id]),
    );
    const nextCenter =
      representatives.reduce(
        (sum, representative) => sum + representative.mode.shiftCm1,
        0,
      ) / representatives.length;

    if (key === previousKey) return representatives;
    previousKey = key;
    center = nextCenter;
  }

  // The one-dimensional nearest-representative update converges for normal
  // finite inputs. This deterministic final pass preserves useful output even
  // for a deliberately pathological tie cycle.
  return representatives;
}

function buildSharedBand(
  representatives: readonly SharedBandRepresentative[],
  totalSelectedMaterialCount: number,
): SharedBand {
  const shifts = representatives.map(
    (representative) => representative.mode.shiftCm1,
  );
  const minimumShiftCm1 = Math.min(...shifts);
  const maximumShiftCm1 = Math.max(...shifts);
  const centerShiftCm1 =
    shifts.reduce((sum, shift) => sum + shift, 0) / shifts.length;
  const participatingMaterialIds = representatives.map(
    (representative) => representative.materialId,
  );

  return {
    id: `shared:${JSON.stringify(
      representatives.map(({ materialId, mode }) => [materialId, mode.id]),
    )}`,
    centerShiftCm1,
    minimumShiftCm1,
    maximumShiftCm1,
    spreadCm1: maximumShiftCm1 - minimumShiftCm1,
    participantCount: representatives.length,
    totalSelectedMaterialCount,
    participatingMaterialIds,
    representatives,
    symmetries: representatives.flatMap(({ mode }) =>
      mode.symmetry ? [mode.symmetry] : [],
    ),
    assignments: representatives.flatMap(({ mode }) =>
      mode.assignment ? [mode.assignment] : [],
    ),
    sourceIds: stableUniqueStrings(
      representatives.flatMap(({ mode }) =>
        mode.sourceId ? [mode.sourceId] : [],
      ),
    ),
    electrodynamicAnnotationReferences: [],
  };
}

/**
 * Cluster shared bands using maximal frequency windows whose total spread is
 * at most the inclusive tolerance. A material contributes at most one mode to
 * a band; when it has multiple candidates, the mode nearest the evolving band
 * center is retained. Dense regions may yield overlapping maximal windows,
 * which keeps distinct nearby bands from being collapsed by chaining.
 */
export function clusterSharedBands(
  selectedMaterialIds: readonly string[],
  modes: readonly RamanMode[],
  toleranceCm1: number,
  minimumParticipants: number,
): SharedBand[] {
  assertValidTolerance(toleranceCm1);
  assertValidMinimumParticipants(minimumParticipants);

  const materialOrder = stableUniqueStrings(selectedMaterialIds);
  if (minimumParticipants > materialOrder.length) return [];

  const materialRank = new Map(
    materialOrder.map((materialId, index) => [materialId, index]),
  );
  const modesByMaterial = indexModesByMaterial(modes);
  const selectedModes = materialOrder
    .flatMap((materialId) => modesByMaterial.get(materialId) ?? [])
    .sort(
      (left, right) =>
        compareNumber(left.shiftCm1, right.shiftCm1) ||
        compareNumber(
          materialRank.get(left.materialId) ?? Number.MAX_SAFE_INTEGER,
          materialRank.get(right.materialId) ?? Number.MAX_SAFE_INTEGER,
        ) ||
        compareText(left.id, right.id),
    );

  if (selectedModes.length === 0) return [];

  const bandsByRepresentativeSet = new Map<string, SharedBand>();
  let right = -1;

  for (let left = 0; left < selectedModes.length; left += 1) {
    if (right < left) right = left;
    while (
      right + 1 < selectedModes.length &&
      selectedModes[right + 1].shiftCm1 - selectedModes[left].shiftCm1 <=
        toleranceCm1
    ) {
      right += 1;
    }

    const canExtendLeft =
      left > 0 &&
      selectedModes[right].shiftCm1 - selectedModes[left - 1].shiftCm1 <=
        toleranceCm1;
    if (canExtendLeft) continue;

    const windowModes = selectedModes.slice(left, right + 1);
    const participatingMaterialCount = new Set(
      windowModes.map((mode) => mode.materialId),
    ).size;
    if (participatingMaterialCount < minimumParticipants) continue;

    const representatives = chooseRepresentatives(windowModes, materialOrder);
    if (representatives.length < minimumParticipants) continue;

    const band = buildSharedBand(representatives, materialOrder.length);
    const representativeKey = JSON.stringify(
      representatives.map(({ materialId, mode }) => [materialId, mode.id]),
    );
    bandsByRepresentativeSet.set(representativeKey, band);
  }

  return Array.from(bandsByRepresentativeSet.values()).sort(
    (left, rightBand) =>
      compareNumber(left.centerShiftCm1, rightBand.centerShiftCm1) ||
      compareNumber(left.minimumShiftCm1, rightBand.minimumShiftCm1) ||
      compareNumber(left.maximumShiftCm1, rightBand.maximumShiftCm1) ||
      compareText(left.id, rightBand.id),
  );
}

export const computeSharedBands = clusterSharedBands;
export const computePairSummaries = summarizePairwiseMatches;
