import { describe, expect, it } from "vitest";

import type {
  ComparisonPreset,
  MaterialCollection,
  MaterialPhase,
  PairwiseModeMatch,
  RamanMode,
} from "./comparisonEngine";
import {
  COMPARISON_SESSION_SCHEMA_VERSION,
  addSelectedMaterial,
  addSelectedMaterials,
  buildRectangularMatrixModel,
  buildSymmetricMatrixModel,
  calculateUniquePairCount,
  clearSelectedMaterials,
  createComparisonSession,
  getSelectionState,
  loadComparisonPreset,
  removeSelectedMaterial,
  replaceSelectedMaterials,
  resetComparisonWorkspace,
  restoreComparisonWorkspace,
  searchMaterialPhases,
  serializeComparisonWorkspace,
  setActiveMaterialPair,
  type ComparisonSessionCatalog,
  type ComparisonWorkspaceState,
} from "./comparisonSession";

function material(
  id: string,
  overrides: Partial<MaterialPhase> = {},
): MaterialPhase {
  return {
    id,
    name: `Material ${id.toUpperCase()}`,
    formula: id.toUpperCase(),
    aliases: [],
    elements: [],
    materialClass: [],
    collectionIds: [],
    ...overrides,
  };
}

const materials = [
  material("a", {
    name: "Alpha quartz",
    formula: "SiO₂",
    aliases: ["Rock crystal"],
    elements: ["Si", "O"],
    materialClass: ["Silicate", "Oxide"],
    phase: "Trigonal phase",
    polymorph: "Low quartz",
    collectionIds: ["left"],
  }),
  material("b", { collectionIds: ["left", "within"] }),
  material("c", {
    name: "Maghemite",
    formula: "Fe₂O₃",
    aliases: ["Gamma iron oxide"],
    elements: ["Fe", "O"],
    materialClass: ["Magnetic oxide"],
    phase: "Cubic phase",
    polymorph: "Gamma",
    collectionIds: ["right", "within"],
  }),
  material("d", { collectionIds: ["within"] }),
] satisfies MaterialPhase[];

const collections = [
  {
    id: "left",
    label: "Left collection",
    seedLabels: [],
    materialIds: ["a", "b", "missing"],
    unresolvedSeeds: [],
  },
  {
    id: "right",
    label: "Right collection",
    seedLabels: [],
    materialIds: ["c"],
    unresolvedSeeds: [],
  },
  {
    id: "within",
    label: "Within collection",
    seedLabels: [],
    materialIds: ["b", "c", "d", "b"],
    unresolvedSeeds: [],
  },
] satisfies MaterialCollection[];

const presets = [
  {
    id: "cross",
    label: "Cross",
    kind: "cross-collection",
    collectionIds: ["left", "right"],
    defaultToleranceCm1: 9,
  },
  {
    id: "within",
    label: "Within",
    kind: "within-collection",
    collectionIds: ["within"],
  },
  {
    id: "custom",
    label: "Custom",
    kind: "custom",
    collectionIds: [],
  },
] satisfies ComparisonPreset[];

const catalog: ComparisonSessionCatalog = {
  presets,
  collections,
  materials,
  defaultPresetId: "cross",
};

function mode(materialId: string, id: string, shiftCm1: number): RamanMode {
  return { id, materialId, shiftCm1, evidenceType: "reference" };
}

function match(
  id: string,
  materialAId: string,
  materialBId: string,
): PairwiseModeMatch {
  const modeA = mode(materialAId, `${id}:a`, 100);
  const modeB = mode(materialBId, `${id}:b`, 102);
  return {
    id,
    materialAId,
    materialBId,
    modeA,
    modeB,
    deltaCm1: -2,
    absoluteDeltaCm1: 2,
    centerShiftCm1: 101,
    electrodynamicAnnotationReferences: [],
  };
}

describe("comparison preset sessions", () => {
  it("creates cross-collection, within-collection, and custom sessions", () => {
    const cross = createComparisonSession(catalog);
    expect(cross.presetId).toBe("cross");
    expect(cross.selectedMaterialIds).toEqual(["a", "b", "c"]);
    expect(cross.activePair).toEqual(["a", "c"]);
    expect(cross.toleranceCm1).toBe(9);

    const within = createComparisonSession(catalog, "within");
    expect(within.selectedMaterialIds).toEqual(["b", "c", "d"]);
    expect(within.activePair).toEqual(["b", "c"]);

    const custom = createComparisonSession(catalog, "custom");
    expect(custom.selectedMaterialIds).toEqual([]);
    expect(custom.activePair).toBeUndefined();
  });

  it("switches presets while preserving comparison controls", () => {
    const cross = {
      ...createComparisonSession(catalog),
      toleranceCm1: 4,
      minimumParticipants: 3,
      frequencyRangeCm1: [50, 900] as const,
      propertyFilterLogic: "any" as const,
    };
    const within = loadComparisonPreset(cross, "within", catalog);

    expect(within).toMatchObject({
      presetId: "within",
      selectedMaterialIds: ["b", "c", "d"],
      activePair: ["b", "c"],
      toleranceCm1: 4,
      minimumParticipants: 3,
      frequencyRangeCm1: [50, 900],
      propertyFilterLogic: "any",
    });

    const custom = loadComparisonPreset(within, "custom", catalog);
    expect(custom.presetId).toBe("custom");
    expect(custom.selectedMaterialIds).toEqual([]);
    expect(custom.activePair).toBeUndefined();
  });

  it("rejects unknown presets and invalid fresh defaults", () => {
    expect(() => createComparisonSession(catalog, "unknown")).toThrow(
      RangeError,
    );
    expect(() =>
      createComparisonSession(catalog, "custom", { toleranceCm1: -1 }),
    ).toThrow(RangeError);
    expect(() =>
      createComparisonSession(catalog, "custom", {
        frequencyRangeCm1: [10, 5],
      }),
    ).toThrow(RangeError);
  });
});

describe("material selection operations", () => {
  it("adds materials without duplicates and automatically selects exactly two", () => {
    let session = createComparisonSession(catalog, "custom");
    session = addSelectedMaterial(session, "a");
    expect(session.selectedMaterialIds).toEqual(["a"]);
    expect(session.activePair).toBeUndefined();

    session = addSelectedMaterials(session, ["b", "a", "b"]);
    expect(session.selectedMaterialIds).toEqual(["a", "b"]);
    expect(session.activePair).toEqual(["a", "b"]);
  });

  it("preserves a valid active pair for many selected materials", () => {
    let session = replaceSelectedMaterials(
      createComparisonSession(catalog, "custom"),
      ["a", "b", "c", "d"],
    );
    session = setActiveMaterialPair(session, ["c", "a"]);
    session = removeSelectedMaterial(session, "d");
    expect(session.activePair).toEqual(["c", "a"]);

    session = removeSelectedMaterial(session, "c");
    expect(session.selectedMaterialIds).toEqual(["a", "b"]);
    expect(session.activePair).toEqual(["a", "b"]);
  });

  it("implements chip removal, complete replacement, and clearing", () => {
    let session = replaceSelectedMaterials(
      createComparisonSession(catalog, "custom"),
      ["d", "a", "d", "c"],
    );
    expect(session.selectedMaterialIds).toEqual(["d", "a", "c"]);
    expect(session.activePair).toEqual(["d", "a"]);

    session = removeSelectedMaterial(session, "a");
    expect(session.selectedMaterialIds).toEqual(["d", "c"]);
    expect(session.activePair).toEqual(["d", "c"]);

    session = clearSelectedMaterials(session);
    expect(session.selectedMaterialIds).toEqual([]);
    expect(session.activePair).toBeUndefined();
    expect(session.presetId).toBe("custom");
  });

  it("rejects active pairs outside the complete selection", () => {
    const session = replaceSelectedMaterials(
      createComparisonSession(catalog, "custom"),
      ["a", "b", "c"],
    );
    expect(() => setActiveMaterialPair(session, ["a", "missing"])).toThrow(
      RangeError,
    );
    expect(() => setActiveMaterialPair(session, ["a", "a"])).toThrow(
      RangeError,
    );
  });
});

describe("selection state and pair count", () => {
  it.each([
    [[], "empty", 0, 0, false],
    [["a"], "one", 1, 0, false],
    [["a", "b"], "two", 2, 1, true],
    [["a", "b", "c", "d"], "many", 4, 6, true],
  ] as const)(
    "classifies %j as %s",
    (selection, kind, count, uniquePairCount, canCompare) => {
      expect(getSelectionState(selection)).toEqual({
        kind,
        count,
        selectedMaterialIds: selection,
        uniquePairCount,
        canCompare,
      });
    },
  );

  it("uses the unique-pair formula after duplicate prevention", () => {
    expect(calculateUniquePairCount(5)).toBe(10);
    expect(calculateUniquePairCount(["a", "b", "a", "c"])).toBe(3);
    expect(() => calculateUniquePairCount(-1)).toThrow(RangeError);
    expect(() => calculateUniquePairCount(2.5)).toThrow(RangeError);
  });
});

describe("material search", () => {
  it.each([
    ["alpha quartz", "a"],
    ["SiO2", "a"],
    ["rock crystal", "a"],
    ["Si", "a"],
    ["silicate", "a"],
    ["trigonal", "a"],
    ["low quartz", "a"],
    ["Fe2O3", "c"],
    ["gamma iron", "c"],
    ["magnetic", "c"],
    ["cubic", "c"],
  ])("searches '%s' across supported material fields", (query, expectedId) => {
    expect(searchMaterialPhases(materials, query).map(({ id }) => id)).toEqual([
      expectedId,
    ]);
  });

  it("preserves catalog order and returns an explicit empty result", () => {
    expect(searchMaterialPhases(materials, "")).toEqual(materials);
    expect(searchMaterialPhases(materials, "not present")).toEqual([]);
  });
});

describe("comparison matrix models", () => {
  const matches = [
    match("ab-1", "a", "b"),
    match("ab-2", "b", "a"),
    match("ab-2", "b", "a"),
    match("ac-1", "a", "c"),
    match("bd-1", "b", "d"),
  ];

  it("builds a symmetric matrix with deliberate diagonal and mirrored counts", () => {
    const matrix = buildSymmetricMatrixModel(["a", "b", "a", "c"], matches, [
      "b",
      "a",
    ]);

    expect(matrix.layout).toBe("symmetric");
    expect(matrix.rowMaterialIds).toEqual(["a", "b", "c"]);
    expect(matrix.columnMaterialIds).toEqual(["a", "b", "c"]);
    expect(matrix.diagonalPolicy).toBe("not-comparable");
    expect(matrix.cells[0][0]).toMatchObject({
      kind: "diagonal",
      matchCount: null,
      isInteractive: false,
    });
    expect(matrix.cells[0][1]).toMatchObject({
      kind: "pair",
      matchCount: 2,
      isActivePair: true,
    });
    expect(matrix.cells[1][0]).toMatchObject({
      kind: "pair",
      matchCount: 2,
      isActivePair: true,
    });
    expect(matrix.cells[1][2]).toMatchObject({
      kind: "pair",
      matchCount: 0,
      isActivePair: false,
    });
  });

  it("builds a rectangular matrix with one active cross-axis cell", () => {
    const matrix = buildRectangularMatrixModel(
      ["a", "b"],
      ["c", "d"],
      matches,
      ["c", "a"],
    );

    expect(matrix.layout).toBe("rectangular");
    expect(matrix.cells).toHaveLength(2);
    expect(matrix.cells[0]).toHaveLength(2);
    expect(matrix.cells[0][0]).toMatchObject({
      pair: ["a", "c"],
      matchCount: 1,
      isActivePair: true,
    });
    expect(matrix.cells[0][1]).toMatchObject({ matchCount: 0 });
    expect(matrix.cells[1][1]).toMatchObject({
      pair: ["b", "d"],
      matchCount: 1,
    });
  });

  it("marks a repeated material on rectangular axes as non-comparable", () => {
    const matrix = buildRectangularMatrixModel(["a"], ["a", "b"], matches, [
      "a",
      "b",
    ]);
    expect(matrix.cells[0][0].kind).toBe("diagonal");
    expect(matrix.cells[0][1]).toMatchObject({
      kind: "pair",
      isActivePair: true,
    });
  });
});

describe("workspace persistence", () => {
  it("serializes and restores a versioned workspace", () => {
    let session = replaceSelectedMaterials(
      createComparisonSession(catalog, "custom", {
        toleranceCm1: 6,
        minimumParticipants: 3,
        frequencyRangeCm1: [80, 800],
      }),
      ["a", "b", "c"],
    );
    session = setActiveMaterialPair(session, ["b", "c"]);
    const workspace: ComparisonWorkspaceState = {
      session,
      tableMode: "shared-bands",
    };
    const serialized = serializeComparisonWorkspace(workspace);

    expect(JSON.parse(serialized).schemaVersion).toBe(
      COMPARISON_SESSION_SCHEMA_VERSION,
    );
    expect(restoreComparisonWorkspace(serialized, catalog)).toEqual({
      state: workspace,
      restored: true,
    });
  });

  it("sanitizes duplicate and unavailable material IDs on restoration", () => {
    const serialized = JSON.stringify({
      schemaVersion: COMPARISON_SESSION_SCHEMA_VERSION,
      workspace: {
        tableMode: "pairwise",
        session: {
          ...createComparisonSession(catalog, "custom"),
          selectedMaterialIds: ["a", "missing", "b", "a"],
          activePair: ["missing", "a"],
        },
      },
    });
    const restored = restoreComparisonWorkspace(serialized, catalog);

    expect(restored.restored).toBe(true);
    expect(restored.state.session.selectedMaterialIds).toEqual(["a", "b"]);
    expect(restored.state.session.activePair).toEqual(["a", "b"]);
  });

  it.each([
    [null, "missing"],
    ["{", "malformed-json"],
    [JSON.stringify({ schemaVersion: 1 }), "schema-version"],
    [
      JSON.stringify({
        schemaVersion: COMPARISON_SESSION_SCHEMA_VERSION,
        workspace: {
          tableMode: "unknown",
          session: createComparisonSession(catalog),
        },
      }),
      "invalid-workspace",
    ],
    [
      JSON.stringify({
        schemaVersion: COMPARISON_SESSION_SCHEMA_VERSION,
        workspace: {
          tableMode: "pairwise",
          session: {
            ...createComparisonSession(catalog),
            toleranceCm1: -1,
          },
        },
      }),
      "invalid-workspace",
    ],
  ] as const)("resets invalid persisted state safely", (serialized, reason) => {
    const result = restoreComparisonWorkspace(serialized, catalog);
    expect(result.restored).toBe(false);
    expect(result.reason).toBe(reason);
    expect(result.state).toEqual(resetComparisonWorkspace(catalog));
  });
});
