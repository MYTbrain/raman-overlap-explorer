import type {
  MaterialPair,
  MaterialPhase,
  PairwiseModeMatch,
  PropertyFilter,
  PropertyFilterLogic,
  SharedBand,
} from "./comparisonEngine";

export interface ExportMaterialReference {
  readonly id: MaterialPhase["id"];
  readonly name: MaterialPhase["name"];
}

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue };

export type ElectrodynamicAnnotations = Readonly<
  Record<string, readonly JsonValue[]>
>;

export interface ComparisonExportInput {
  readonly schemaVersion: string;
  readonly corpusVersion: string;
  readonly presetId: string;
  readonly selectedMaterials: readonly MaterialPhase[];
  readonly activePair?: MaterialPair;
  readonly frequencyRangeCm1: readonly [minimumCm1: number, maximumCm1: number];
  readonly toleranceCm1: number;
  readonly minimumParticipants: number;
  readonly propertyFilters: readonly PropertyFilter[];
  readonly propertyFilterLogic: PropertyFilterLogic;
  readonly pairwiseMatches: readonly PairwiseModeMatch[];
  readonly sharedBands: readonly SharedBand[];
  readonly electrodynamicAnnotations?: ElectrodynamicAnnotations;
  readonly sourceIds: readonly string[];
  /** Supplied by the caller so exports are reproducible in tests and pipelines. */
  readonly generatedAt: string;
}

export interface ComparisonExportPayload {
  readonly schemaVersion: string;
  readonly corpusVersion: string;
  readonly presetId: string;
  readonly selectedMaterials: readonly ExportMaterialReference[];
  readonly activePair: MaterialPair | null;
  readonly frequencyRangeCm1: {
    readonly minimum: number;
    readonly maximum: number;
  };
  readonly toleranceCm1: number;
  readonly minimumParticipants: number;
  readonly propertyFilters: readonly PropertyFilter[];
  readonly propertyFilterLogic: PropertyFilterLogic;
  readonly pairwiseMatches: readonly PairwiseModeMatch[];
  readonly sharedBands: readonly SharedBand[];
  readonly electrodynamicAnnotations: ElectrodynamicAnnotations;
  readonly sourceIds: readonly string[];
  readonly generatedAt: string;
}

export function buildComparisonExportPayload(
  input: ComparisonExportInput,
): ComparisonExportPayload {
  const electrodynamicAnnotations: Record<string, readonly JsonValue[]> = {};
  for (const [matchId, annotations] of Object.entries(
    input.electrodynamicAnnotations ?? {},
  )) {
    electrodynamicAnnotations[matchId] = [...annotations];
  }

  return {
    schemaVersion: input.schemaVersion,
    corpusVersion: input.corpusVersion,
    presetId: input.presetId,
    selectedMaterials: input.selectedMaterials.map(({ id, name }) => ({
      id,
      name,
    })),
    activePair: input.activePair ? [...input.activePair] : null,
    frequencyRangeCm1: {
      minimum: input.frequencyRangeCm1[0],
      maximum: input.frequencyRangeCm1[1],
    },
    toleranceCm1: input.toleranceCm1,
    minimumParticipants: input.minimumParticipants,
    propertyFilters: [...input.propertyFilters],
    propertyFilterLogic: input.propertyFilterLogic,
    pairwiseMatches: [...input.pairwiseMatches],
    sharedBands: [...input.sharedBands],
    electrodynamicAnnotations,
    sourceIds: [...input.sourceIds],
    generatedAt: input.generatedAt,
  };
}

const CSV_COLUMNS = [
  "record_type",
  "schema_version",
  "corpus_version",
  "preset_id",
  "generated_at",
  "selected_material_ids",
  "selected_material_names",
  "active_material_a_id",
  "active_material_b_id",
  "frequency_minimum_cm_1",
  "frequency_maximum_cm_1",
  "tolerance_cm_1",
  "minimum_participants",
  "property_filters_json",
  "property_filter_logic",
  "source_ids",
  "shared_bands_json",
  "shared_band_annotations_json",
  "match_id",
  "electrodynamic_annotations_json",
  "material_a_id",
  "material_a_name",
  "mode_a_id",
  "mode_a_shift_cm_1",
  "mode_a_uncertainty_cm_1",
  "mode_a_relative_intensity",
  "mode_a_fwhm_cm_1",
  "mode_a_symmetry",
  "mode_a_assignment",
  "mode_a_evidence_type",
  "mode_a_source_id",
  "material_b_id",
  "material_b_name",
  "mode_b_id",
  "mode_b_shift_cm_1",
  "mode_b_uncertainty_cm_1",
  "mode_b_relative_intensity",
  "mode_b_fwhm_cm_1",
  "mode_b_symmetry",
  "mode_b_assignment",
  "mode_b_evidence_type",
  "mode_b_source_id",
  "delta_cm_1",
  "absolute_delta_cm_1",
  "center_shift_cm_1",
] as const;

type CsvValue = string | number | boolean | null | undefined;

/** Escape one field according to RFC 4180 quoting and doubled-quote rules. */
export function escapeCsvField(value: CsvValue): string {
  if (value === null || value === undefined) return "";

  const text = String(value);
  if (!/[",\r\n]/.test(text)) return text;
  return `"${text.replaceAll('"', '""')}"`;
}

function serializeCsvRow(values: readonly CsvValue[]): string {
  return values.map(escapeCsvField).join(",");
}

function metadataCells(payload: ComparisonExportPayload): CsvValue[] {
  return [
    payload.schemaVersion,
    payload.corpusVersion,
    payload.presetId,
    payload.generatedAt,
    JSON.stringify(payload.selectedMaterials.map(({ id }) => id)),
    JSON.stringify(payload.selectedMaterials.map(({ name }) => name)),
    payload.activePair?.[0],
    payload.activePair?.[1],
    payload.frequencyRangeCm1.minimum,
    payload.frequencyRangeCm1.maximum,
    payload.toleranceCm1,
    payload.minimumParticipants,
    JSON.stringify(payload.propertyFilters),
    payload.propertyFilterLogic,
    JSON.stringify(payload.sourceIds),
    JSON.stringify(payload.sharedBands),
    JSON.stringify(
      Object.fromEntries(
        payload.sharedBands.map(({ id }) => [
          id,
          payload.electrodynamicAnnotations[id] ?? [],
        ]),
      ),
    ),
  ];
}

function matchCells(
  match: PairwiseModeMatch,
  materialNames: ReadonlyMap<string, string>,
  electrodynamicAnnotations: ElectrodynamicAnnotations,
): CsvValue[] {
  return [
    match.id,
    JSON.stringify(electrodynamicAnnotations[match.id] ?? []),
    match.materialAId,
    materialNames.get(match.materialAId),
    match.modeA.id,
    match.modeA.shiftCm1,
    match.modeA.uncertaintyCm1,
    match.modeA.relativeIntensity,
    match.modeA.fwhmCm1,
    match.modeA.symmetry,
    match.modeA.assignment,
    match.modeA.evidenceType,
    match.modeA.sourceId,
    match.materialBId,
    materialNames.get(match.materialBId),
    match.modeB.id,
    match.modeB.shiftCm1,
    match.modeB.uncertaintyCm1,
    match.modeB.relativeIntensity,
    match.modeB.fwhmCm1,
    match.modeB.symmetry,
    match.modeB.assignment,
    match.modeB.evidenceType,
    match.modeB.sourceId,
    match.deltaCm1,
    match.absoluteDeltaCm1,
    match.centerShiftCm1,
  ];
}

/**
 * Serialize one row per pairwise match. With no matches, a metadata-only row
 * keeps the session settings available to downstream tools.
 */
export function serializeComparisonCsv(input: ComparisonExportInput): string {
  const payload = buildComparisonExportPayload(input);
  const metadata = metadataCells(payload);
  const materialNames = new Map(
    payload.selectedMaterials.map(({ id, name }) => [id, name]),
  );
  const rows = payload.pairwiseMatches.length
    ? payload.pairwiseMatches.map((match) =>
        serializeCsvRow([
          "match",
          ...metadata,
          ...matchCells(
            match,
            materialNames,
            payload.electrodynamicAnnotations,
          ),
        ]),
      )
    : [
        serializeCsvRow([
          "metadata",
          ...metadata,
          ...Array.from({ length: 27 }, () => ""),
        ]),
      ];

  return [serializeCsvRow(CSV_COLUMNS), ...rows].join("\r\n") + "\r\n";
}
