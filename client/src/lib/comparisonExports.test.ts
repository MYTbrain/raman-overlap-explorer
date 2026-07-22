import { describe, expect, it } from "vitest";

import type {
  MaterialPhase,
  PairwiseModeMatch,
  RamanMode,
  SharedBand,
} from "./comparisonEngine";
import {
  buildComparisonExportPayload,
  escapeCsvField,
  serializeComparisonCsv,
  type ComparisonExportInput,
} from "./comparisonExports";

function material(id: string, name: string): MaterialPhase {
  return {
    id,
    name,
    formula: "",
    aliases: [],
    elements: [],
    materialClass: [],
    collectionIds: [],
  };
}

function mode(materialId: string, id: string, shiftCm1: number): RamanMode {
  return {
    id,
    materialId,
    shiftCm1,
    evidenceType: "reference",
  };
}

const materialA = material("material-1", 'Material, "One"');
const materialB = material("material-2", "Material\nTwo");
const modeA = mode(materialA.id, "mode-1", 100);
const modeB = mode(materialB.id, "mode-2", 104);
const match: PairwiseModeMatch = {
  id: "match-1",
  materialAId: materialA.id,
  materialBId: materialB.id,
  modeA,
  modeB,
  deltaCm1: -4,
  absoluteDeltaCm1: 4,
  centerShiftCm1: 102,
  electrodynamicAnnotationReferences: [],
};
const sharedBand: SharedBand = {
  id: "band-1",
  centerShiftCm1: 102,
  minimumShiftCm1: 100,
  maximumShiftCm1: 104,
  spreadCm1: 4,
  participantCount: 2,
  totalSelectedMaterialCount: 2,
  participatingMaterialIds: [materialA.id, materialB.id],
  representatives: [
    { materialId: materialA.id, mode: modeA },
    { materialId: materialB.id, mode: modeB },
  ],
  symmetries: [],
  assignments: [],
  sourceIds: ["source-1"],
  electrodynamicAnnotationReferences: [],
};

function exportInput(
  overrides: Partial<ComparisonExportInput> = {},
): ComparisonExportInput {
  return {
    schemaVersion: "2.0.0",
    corpusVersion: "corpus-1",
    presetId: "preset-1",
    selectedMaterials: [materialA, materialB],
    activePair: [materialA.id, materialB.id],
    frequencyRangeCm1: [50, 500],
    toleranceCm1: 8,
    minimumParticipants: 2,
    propertyFilters: [
      {
        kind: "numeric",
        propertyType: "property-1",
        minimumValue: 1,
        maximumValue: 5,
        unit: "unit-1",
      },
    ],
    propertyFilterLogic: "all",
    pairwiseMatches: [match],
    sharedBands: [sharedBand],
    sourceIds: ["source-1"],
    generatedAt: "2026-01-02T03:04:05.000Z",
    ...overrides,
  };
}

describe("comparison export payload", () => {
  it("keeps complete generic metadata alongside match and shared-band data", () => {
    const payload = buildComparisonExportPayload(exportInput());

    expect(payload).toMatchObject({
      schemaVersion: "2.0.0",
      corpusVersion: "corpus-1",
      presetId: "preset-1",
      selectedMaterials: [
        { id: "material-1", name: 'Material, "One"' },
        { id: "material-2", name: "Material\nTwo" },
      ],
      activePair: ["material-1", "material-2"],
      frequencyRangeCm1: { minimum: 50, maximum: 500 },
      toleranceCm1: 8,
      minimumParticipants: 2,
      propertyFilterLogic: "all",
      sourceIds: ["source-1"],
      generatedAt: "2026-01-02T03:04:05.000Z",
    });
    expect(payload.propertyFilters).toHaveLength(1);
    expect(payload.pairwiseMatches).toEqual([match]);
    expect(payload.sharedBands).toEqual([sharedBand]);
  });

  it("uses exactly the caller-supplied timestamp", () => {
    const generatedAt = "stable-build-timestamp";
    const payload = buildComparisonExportPayload(exportInput({ generatedAt }));

    expect(payload.generatedAt).toBe(generatedAt);
    expect(serializeComparisonCsv(exportInput({ generatedAt }))).toContain(
      `,${generatedAt},`,
    );
  });

  it("keeps match and shared-band electrodynamic annotations in JSON and CSV exports", () => {
    const electrodynamicAnnotations = {
      "match-1": [
        {
          propertyId: "property-1",
          assessment: "annotation-1",
          values: [1, 2, null],
        },
      ],
      "band-1": [
        {
          propertyId: "property-2",
          assessment: "shared-band-annotation",
        },
      ],
    } as const;
    const input = exportInput({ electrodynamicAnnotations });

    expect(
      buildComparisonExportPayload(input).electrodynamicAnnotations,
    ).toEqual(electrodynamicAnnotations);
    expect(serializeComparisonCsv(input)).toContain(
      escapeCsvField(JSON.stringify(electrodynamicAnnotations["match-1"])),
    );
    expect(serializeComparisonCsv(input)).toContain(
      escapeCsvField(
        JSON.stringify({ "band-1": electrodynamicAnnotations["band-1"] }),
      ),
    );
  });
});

describe("comparison CSV export", () => {
  it("escapes delimiters, quotes, and line breaks using doubled quotes", () => {
    expect(escapeCsvField('alpha, "beta"\r\ngamma')).toBe(
      '"alpha, ""beta""\r\ngamma"',
    );

    const csv = serializeComparisonCsv(exportInput());
    expect(csv).toContain('"[""material-1"",""material-2""]"');
    expect(csv).toContain(
      escapeCsvField(JSON.stringify(['Material, "One"', "Material\nTwo"])),
    );
  });

  it("uses neutral material and mode column names", () => {
    const [header] = serializeComparisonCsv(exportInput()).split("\r\n");

    expect(header).toContain("material_a_id");
    expect(header).toContain("material_b_id");
    expect(header).toContain("mode_a_shift_cm_1");
    expect(header).toContain("mode_b_shift_cm_1");
  });

  it("writes one metadata-only row when no matches are present", () => {
    const csv = serializeComparisonCsv(exportInput({ pairwiseMatches: [] }));
    const rows = csv.split("\r\n");

    expect(rows).toHaveLength(3);
    expect(rows[1].startsWith("metadata,")).toBe(true);
    expect(rows[1]).toContain("corpus-1,preset-1");
    expect(rows[2]).toBe("");
    expect(rows[0].split(",")).toHaveLength(45);
    expect(rows[1].endsWith(",".repeat(27))).toBe(true);
  });
});
