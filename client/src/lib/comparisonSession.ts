import type {
  ComparisonPreset,
  ComparisonSession,
  MaterialCollection,
  MaterialPair,
  MaterialPhase,
  PairwiseModeMatch,
  PropertyFilter,
  PropertyFilterLogic,
} from "./comparisonEngine";

export const COMPARISON_SESSION_SCHEMA_VERSION = 2 as const;

export type ComparisonTableMode = "pairwise" | "shared-bands";

export interface ComparisonSessionCatalog {
  readonly presets: readonly ComparisonPreset[];
  readonly collections: readonly MaterialCollection[];
  readonly materials: readonly MaterialPhase[];
  readonly defaultPresetId?: string;
}

export interface ComparisonSessionDefaults {
  readonly toleranceCm1?: number;
  readonly minimumParticipants?: number;
  readonly frequencyRangeCm1?: readonly [number, number];
  readonly propertyFilters?: readonly PropertyFilter[];
  readonly propertyFilterLogic?: PropertyFilterLogic;
  readonly tableMode?: ComparisonTableMode;
}

interface MaterialSelectionStateBase {
  readonly selectedMaterialIds: readonly string[];
  readonly uniquePairCount: number;
  readonly canCompare: boolean;
}

export type MaterialSelectionState =
  | (MaterialSelectionStateBase & { readonly kind: "empty"; readonly count: 0 })
  | (MaterialSelectionStateBase & { readonly kind: "one"; readonly count: 1 })
  | (MaterialSelectionStateBase & { readonly kind: "two"; readonly count: 2 })
  | (MaterialSelectionStateBase & {
      readonly kind: "many";
      readonly count: number;
    });

export interface ComparisonWorkspaceState {
  readonly session: ComparisonSession;
  readonly tableMode: ComparisonTableMode;
}

export interface ComparisonMatrixDiagonalCell {
  readonly kind: "diagonal";
  readonly rowMaterialId: string;
  readonly columnMaterialId: string;
  readonly pair?: undefined;
  readonly matchCount: null;
  readonly isInteractive: false;
  readonly isActivePair: false;
}

export interface ComparisonMatrixPairCell {
  readonly kind: "pair";
  readonly rowMaterialId: string;
  readonly columnMaterialId: string;
  readonly pair: MaterialPair;
  readonly matchCount: number;
  readonly isInteractive: true;
  readonly isActivePair: boolean;
}

export type ComparisonMatrixCell =
  | ComparisonMatrixDiagonalCell
  | ComparisonMatrixPairCell;

export interface ComparisonMatrixModel {
  readonly layout: "rectangular" | "symmetric";
  readonly rowMaterialIds: readonly string[];
  readonly columnMaterialIds: readonly string[];
  /** Self-comparisons are intentionally not calculated or selectable. */
  readonly diagonalPolicy: "not-comparable";
  readonly cells: readonly (readonly ComparisonMatrixCell[])[];
  readonly activePair?: MaterialPair;
}

export type PersistenceResetReason =
  | "missing"
  | "malformed-json"
  | "schema-version"
  | "invalid-workspace";

export interface RestoreComparisonWorkspaceResult {
  readonly state: ComparisonWorkspaceState;
  readonly restored: boolean;
  readonly reason?: PersistenceResetReason;
}

interface PersistedComparisonWorkspace {
  readonly schemaVersion: typeof COMPARISON_SESSION_SCHEMA_VERSION;
  readonly workspace: ComparisonWorkspaceState;
}

const DEFAULT_TOLERANCE_CM1 = 15;
const DEFAULT_MINIMUM_PARTICIPANTS = 2;
const DEFAULT_FREQUENCY_RANGE_CM1 = [0, 0] as const;

function stableUniqueMaterialIds(materialIds: readonly string[]): string[] {
  const uniqueIds: string[] = [];
  const seen = new Set<string>();

  for (const materialId of materialIds) {
    if (!materialId || seen.has(materialId)) continue;
    seen.add(materialId);
    uniqueIds.push(materialId);
  }

  return uniqueIds;
}

function unorderedPairKey(materialAId: string, materialBId: string): string {
  return materialAId < materialBId
    ? JSON.stringify([materialAId, materialBId])
    : JSON.stringify([materialBId, materialAId]);
}

function pairsAreEqual(
  left: MaterialPair | undefined,
  right: MaterialPair | undefined,
): boolean {
  if (!left || !right) return false;
  return (
    unorderedPairKey(left[0], left[1]) === unorderedPairKey(right[0], right[1])
  );
}

function isValidPairForSelection(
  pair: MaterialPair | undefined,
  materialIds: readonly string[],
): pair is MaterialPair {
  return Boolean(
    pair &&
      pair[0] !== pair[1] &&
      materialIds.includes(pair[0]) &&
      materialIds.includes(pair[1]),
  );
}

function reconcileActivePair(
  materialIds: readonly string[],
  activePair?: MaterialPair,
): MaterialPair | undefined {
  if (materialIds.length < 2) return undefined;
  if (materialIds.length === 2) return [materialIds[0], materialIds[1]];
  if (isValidPairForSelection(activePair, materialIds)) {
    return [activePair[0], activePair[1]];
  }
  return [materialIds[0], materialIds[1]];
}

function assertFiniteNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite, non-negative number`);
  }
}

function assertMinimumParticipants(value: number): void {
  if (!Number.isInteger(value) || value < 2) {
    throw new RangeError(
      "minimumParticipants must be an integer of at least 2",
    );
  }
}

function assertFrequencyRange(range: readonly [number, number]): void {
  if (
    !Number.isFinite(range[0]) ||
    !Number.isFinite(range[1]) ||
    range[0] < 0 ||
    range[1] < range[0]
  ) {
    throw new RangeError(
      "frequencyRangeCm1 must contain finite, non-negative ascending bounds",
    );
  }
}

function resolvePreset(
  catalog: ComparisonSessionCatalog,
  presetId?: string,
): ComparisonPreset {
  const resolvedPresetId =
    presetId ?? catalog.defaultPresetId ?? catalog.presets[0]?.id;
  const preset = catalog.presets.find(({ id }) => id === resolvedPresetId);
  if (!preset) {
    throw new RangeError(
      `Unknown comparison preset: ${resolvedPresetId ?? "none"}`,
    );
  }
  return preset;
}

function resolvePresetMaterialIds(
  preset: ComparisonPreset,
  catalog: ComparisonSessionCatalog,
): string[] {
  const knownMaterialIds = new Set(catalog.materials.map(({ id }) => id));
  const collectionById = new Map(
    catalog.collections.map((collection) => [collection.id, collection]),
  );
  const requestedMaterialIds =
    preset.defaultMaterialIds ??
    preset.collectionIds.flatMap(
      (collectionId) => collectionById.get(collectionId)?.materialIds ?? [],
    );

  return stableUniqueMaterialIds(requestedMaterialIds).filter((materialId) =>
    knownMaterialIds.has(materialId),
  );
}

function resolveCrossCollectionPair(
  preset: ComparisonPreset,
  selectedMaterialIds: readonly string[],
  catalog: ComparisonSessionCatalog,
): MaterialPair | undefined {
  if (preset.kind !== "cross-collection" || preset.collectionIds.length < 2) {
    return undefined;
  }

  const collectionById = new Map(
    catalog.collections.map((collection) => [collection.id, collection]),
  );
  const firstGroup = collectionById.get(preset.collectionIds[0]);
  const secondGroup = collectionById.get(preset.collectionIds[1]);
  const materialAId = firstGroup?.materialIds.find((id) =>
    selectedMaterialIds.includes(id),
  );
  const materialBId = secondGroup?.materialIds.find((id) =>
    selectedMaterialIds.includes(id),
  );

  return materialAId && materialBId && materialAId !== materialBId
    ? [materialAId, materialBId]
    : undefined;
}

function buildSessionForPreset(
  preset: ComparisonPreset,
  catalog: ComparisonSessionCatalog,
  defaults: ComparisonSessionDefaults,
): ComparisonSession {
  const selectedMaterialIds = resolvePresetMaterialIds(preset, catalog);
  const toleranceCm1 =
    defaults.toleranceCm1 ??
    preset.defaultToleranceCm1 ??
    DEFAULT_TOLERANCE_CM1;
  const minimumParticipants =
    defaults.minimumParticipants ?? DEFAULT_MINIMUM_PARTICIPANTS;
  const frequencyRangeCm1 =
    defaults.frequencyRangeCm1 ?? DEFAULT_FREQUENCY_RANGE_CM1;

  assertFiniteNonNegative(toleranceCm1, "toleranceCm1");
  assertMinimumParticipants(minimumParticipants);
  assertFrequencyRange(frequencyRangeCm1);

  const preferredActivePair = resolveCrossCollectionPair(
    preset,
    selectedMaterialIds,
    catalog,
  );

  return {
    presetId: preset.id,
    selectedMaterialIds,
    activePair: reconcileActivePair(selectedMaterialIds, preferredActivePair),
    toleranceCm1,
    minimumParticipants,
    frequencyRangeCm1: [frequencyRangeCm1[0], frequencyRangeCm1[1]],
    propertyFilters: [...(defaults.propertyFilters ?? [])],
    propertyFilterLogic: defaults.propertyFilterLogic ?? "all",
  };
}

/** Create a fresh session from a resolved preset and known material catalog. */
export function createComparisonSession(
  catalog: ComparisonSessionCatalog,
  presetId?: string,
  defaults: ComparisonSessionDefaults = {},
): ComparisonSession {
  return buildSessionForPreset(
    resolvePreset(catalog, presetId),
    catalog,
    defaults,
  );
}

/**
 * Load a different preset while preserving user-adjustable comparison controls.
 * The selected material set is replaced with the preset's resolved materials.
 */
export function loadComparisonPreset(
  session: ComparisonSession,
  presetId: string,
  catalog: ComparisonSessionCatalog,
): ComparisonSession {
  const preset = resolvePreset(catalog, presetId);
  return buildSessionForPreset(preset, catalog, {
    toleranceCm1: session.toleranceCm1,
    minimumParticipants: session.minimumParticipants,
    frequencyRangeCm1: session.frequencyRangeCm1,
    propertyFilters: session.propertyFilters,
    propertyFilterLogic: session.propertyFilterLogic,
  });
}

function withSelectedMaterials(
  session: ComparisonSession,
  materialIds: readonly string[],
): ComparisonSession {
  const selectedMaterialIds = stableUniqueMaterialIds(materialIds);
  return {
    ...session,
    selectedMaterialIds,
    activePair: reconcileActivePair(selectedMaterialIds, session.activePair),
  };
}

export function addSelectedMaterial(
  session: ComparisonSession,
  materialId: string,
): ComparisonSession {
  return withSelectedMaterials(session, [
    ...session.selectedMaterialIds,
    materialId,
  ]);
}

export function addSelectedMaterials(
  session: ComparisonSession,
  materialIds: readonly string[],
): ComparisonSession {
  return withSelectedMaterials(session, [
    ...session.selectedMaterialIds,
    ...materialIds,
  ]);
}

export function removeSelectedMaterial(
  session: ComparisonSession,
  materialId: string,
): ComparisonSession {
  return withSelectedMaterials(
    session,
    session.selectedMaterialIds.filter((id) => id !== materialId),
  );
}

export function replaceSelectedMaterials(
  session: ComparisonSession,
  materialIds: readonly string[],
): ComparisonSession {
  return withSelectedMaterials(session, materialIds);
}

export function clearSelectedMaterials(
  session: ComparisonSession,
): ComparisonSession {
  return withSelectedMaterials(session, []);
}

export function setActiveMaterialPair(
  session: ComparisonSession,
  pair: MaterialPair,
): ComparisonSession {
  if (!isValidPairForSelection(pair, session.selectedMaterialIds)) {
    throw new RangeError(
      "The active pair must contain two distinct selected materials",
    );
  }
  return { ...session, activePair: [pair[0], pair[1]] };
}

export function calculateUniquePairCount(
  selection: number | readonly string[],
): number {
  const materialCount =
    typeof selection === "number"
      ? selection
      : stableUniqueMaterialIds(selection).length;
  if (!Number.isInteger(materialCount) || materialCount < 0) {
    throw new RangeError("materialCount must be a non-negative integer");
  }
  if (materialCount < 2) return 0;
  return (materialCount * (materialCount - 1)) / 2;
}

export function getSelectionState(
  materialIds: readonly string[],
): MaterialSelectionState {
  const selectedMaterialIds = stableUniqueMaterialIds(materialIds);
  const count = selectedMaterialIds.length;
  const base = {
    selectedMaterialIds,
    uniquePairCount: calculateUniquePairCount(count),
    canCompare: count >= 2,
  };

  if (count === 0) return { ...base, kind: "empty", count: 0 };
  if (count === 1) return { ...base, kind: "one", count: 1 };
  if (count === 2) return { ...base, kind: "two", count: 2 };
  return { ...base, kind: "many", count };
}

const SEARCH_CHARACTER_MAP: Readonly<Record<string, string>> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
};

function normalizeSearchValue(value: string): string {
  return value
    .normalize("NFKD")
    .replace(
      /[₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹]/g,
      (character) => SEARCH_CHARACTER_MAP[character] ?? character,
    )
    .toLocaleLowerCase("en-US")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Search every user-facing material identity and classification field. */
export function searchMaterialPhases(
  materials: readonly MaterialPhase[],
  query: string,
): MaterialPhase[] {
  const normalizedQuery = normalizeSearchValue(query);
  if (!normalizedQuery) return [...materials];
  const queryTerms = normalizedQuery.split(/\s+/);

  return materials.filter((material) => {
    const fields = [
      material.name,
      material.formula,
      ...material.aliases,
      ...material.elements,
      ...material.materialClass,
      material.phase,
      material.polymorph,
    ]
      .filter((field): field is string => Boolean(field))
      .map(normalizeSearchValue);
    const compactFields = fields.map((field) => field.replace(/\s+/g, ""));

    return queryTerms.every((term) => {
      const compactTerm = term.replace(/\s+/g, "");
      return fields.some(
        (field, index) =>
          field.includes(term) || compactFields[index].includes(compactTerm),
      );
    });
  });
}

function buildPairCountMap(
  matches: readonly PairwiseModeMatch[],
): Map<string, number> {
  const counts = new Map<string, number>();
  const seenMatchIdsByPair = new Map<string, Set<string>>();

  for (const match of matches) {
    if (match.materialAId === match.materialBId) continue;
    const key = unorderedPairKey(match.materialAId, match.materialBId);
    const seenMatchIds = seenMatchIdsByPair.get(key) ?? new Set<string>();
    if (seenMatchIds.has(match.id)) continue;
    seenMatchIds.add(match.id);
    seenMatchIdsByPair.set(key, seenMatchIds);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return counts;
}

function buildMatrixModel(
  layout: ComparisonMatrixModel["layout"],
  rowMaterialIds: readonly string[],
  columnMaterialIds: readonly string[],
  matches: readonly PairwiseModeMatch[],
  activePair?: MaterialPair,
): ComparisonMatrixModel {
  const rows = stableUniqueMaterialIds(rowMaterialIds);
  const columns = stableUniqueMaterialIds(columnMaterialIds);
  const availableMaterialIds = stableUniqueMaterialIds([...rows, ...columns]);
  const activePairIsRepresented =
    isValidPairForSelection(activePair, availableMaterialIds) &&
    rows.some((rowMaterialId) =>
      columns.some(
        (columnMaterialId) =>
          rowMaterialId !== columnMaterialId &&
          pairsAreEqual([rowMaterialId, columnMaterialId], activePair),
      ),
    );
  const resolvedActivePair = activePairIsRepresented
    ? ([activePair[0], activePair[1]] as MaterialPair)
    : undefined;
  const pairCounts = buildPairCountMap(matches);
  const cells = rows.map((rowMaterialId) =>
    columns.map((columnMaterialId): ComparisonMatrixCell => {
      if (rowMaterialId === columnMaterialId) {
        return {
          kind: "diagonal",
          rowMaterialId,
          columnMaterialId,
          matchCount: null,
          isInteractive: false,
          isActivePair: false,
        };
      }

      const pair: MaterialPair = [rowMaterialId, columnMaterialId];
      return {
        kind: "pair",
        rowMaterialId,
        columnMaterialId,
        pair,
        matchCount:
          pairCounts.get(unorderedPairKey(rowMaterialId, columnMaterialId)) ??
          0,
        isInteractive: true,
        isActivePair: pairsAreEqual(pair, resolvedActivePair),
      };
    }),
  );

  return {
    layout,
    rowMaterialIds: rows,
    columnMaterialIds: columns,
    diagonalPolicy: "not-comparable",
    cells,
    activePair: resolvedActivePair,
  };
}

export function buildSymmetricMatrixModel(
  materialIds: readonly string[],
  matches: readonly PairwiseModeMatch[],
  activePair?: MaterialPair,
): ComparisonMatrixModel {
  const selectedMaterialIds = stableUniqueMaterialIds(materialIds);
  return buildMatrixModel(
    "symmetric",
    selectedMaterialIds,
    selectedMaterialIds,
    matches,
    activePair,
  );
}

export function buildRectangularMatrixModel(
  rowMaterialIds: readonly string[],
  columnMaterialIds: readonly string[],
  matches: readonly PairwiseModeMatch[],
  activePair?: MaterialPair,
): ComparisonMatrixModel {
  return buildMatrixModel(
    "rectangular",
    rowMaterialIds,
    columnMaterialIds,
    matches,
    activePair,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === "string")
  );
}

function isMaterialPair(value: unknown): value is [string, string] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === "string" &&
    typeof value[1] === "string" &&
    value[0] !== value[1]
  );
}

function isFrequencyRange(value: unknown): value is [number, number] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number" &&
    Number.isFinite(value[0]) &&
    Number.isFinite(value[1]) &&
    value[0] >= 0 &&
    value[1] >= value[0]
  );
}

function isPropertyFilter(value: unknown): value is PropertyFilter {
  if (!isRecord(value) || typeof value.propertyType !== "string") return false;
  if (value.kind === "numeric") {
    return (
      (value.minimumValue === undefined ||
        (typeof value.minimumValue === "number" &&
          Number.isFinite(value.minimumValue))) &&
      (value.maximumValue === undefined ||
        (typeof value.maximumValue === "number" &&
          Number.isFinite(value.maximumValue))) &&
      (value.unit === undefined || typeof value.unit === "string")
    );
  }
  if (value.kind === "boolean") return typeof value.value === "boolean";
  if (value.kind === "categorical") return isStringArray(value.values);
  return false;
}

function parseWorkspace(
  value: unknown,
  catalog: ComparisonSessionCatalog,
): ComparisonWorkspaceState | undefined {
  if (!isRecord(value) || !isRecord(value.session)) return undefined;
  if (value.tableMode !== "pairwise" && value.tableMode !== "shared-bands") {
    return undefined;
  }

  const session = value.session;
  if (
    (session.presetId !== undefined && typeof session.presetId !== "string") ||
    !isStringArray(session.selectedMaterialIds) ||
    (session.activePair !== undefined && !isMaterialPair(session.activePair)) ||
    typeof session.toleranceCm1 !== "number" ||
    !Number.isFinite(session.toleranceCm1) ||
    session.toleranceCm1 < 0 ||
    typeof session.minimumParticipants !== "number" ||
    !Number.isInteger(session.minimumParticipants) ||
    session.minimumParticipants < 2 ||
    !isFrequencyRange(session.frequencyRangeCm1) ||
    !Array.isArray(session.propertyFilters) ||
    !session.propertyFilters.every(isPropertyFilter) ||
    (session.propertyFilterLogic !== "all" &&
      session.propertyFilterLogic !== "any")
  ) {
    return undefined;
  }

  if (
    session.presetId !== undefined &&
    !catalog.presets.some(({ id }) => id === session.presetId)
  ) {
    return undefined;
  }

  const knownMaterialIds = new Set(catalog.materials.map(({ id }) => id));
  const selectedMaterialIds = stableUniqueMaterialIds(
    session.selectedMaterialIds,
  ).filter((materialId) => knownMaterialIds.has(materialId));
  const activePair = reconcileActivePair(
    selectedMaterialIds,
    session.activePair as MaterialPair | undefined,
  );

  return {
    tableMode: value.tableMode,
    session: {
      presetId: session.presetId,
      selectedMaterialIds,
      activePair,
      toleranceCm1: session.toleranceCm1,
      minimumParticipants: session.minimumParticipants,
      frequencyRangeCm1: [
        session.frequencyRangeCm1[0],
        session.frequencyRangeCm1[1],
      ],
      propertyFilters: session.propertyFilters,
      propertyFilterLogic: session.propertyFilterLogic,
    },
  };
}

export function resetComparisonWorkspace(
  catalog: ComparisonSessionCatalog,
  presetId?: string,
  defaults: ComparisonSessionDefaults = {},
): ComparisonWorkspaceState {
  return {
    session: createComparisonSession(catalog, presetId, defaults),
    tableMode: defaults.tableMode ?? "pairwise",
  };
}

export function serializeComparisonWorkspace(
  state: ComparisonWorkspaceState,
): string {
  const payload: PersistedComparisonWorkspace = {
    schemaVersion: COMPARISON_SESSION_SCHEMA_VERSION,
    workspace: state,
  };
  return JSON.stringify(payload);
}

export function restoreComparisonWorkspace(
  serialized: string | null | undefined,
  catalog: ComparisonSessionCatalog,
  presetId?: string,
  defaults: ComparisonSessionDefaults = {},
): RestoreComparisonWorkspaceResult {
  const reset = (
    reason: PersistenceResetReason,
  ): RestoreComparisonWorkspaceResult => ({
    state: resetComparisonWorkspace(catalog, presetId, defaults),
    restored: false,
    reason,
  });

  if (!serialized) return reset("missing");

  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    return reset("malformed-json");
  }

  if (
    !isRecord(parsed) ||
    parsed.schemaVersion !== COMPARISON_SESSION_SCHEMA_VERSION
  ) {
    return reset("schema-version");
  }

  const workspace = parseWorkspace(parsed.workspace, catalog);
  if (!workspace) return reset("invalid-workspace");

  return { state: workspace, restored: true };
}
