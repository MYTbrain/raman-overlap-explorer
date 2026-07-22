import { describe, expect, it } from "vitest";

import {
  clusterSharedBands,
  computeCrossCollectionMatches,
  computePairwiseMatches,
  computeWithinSelectionMatches,
  generateCrossCollectionPairs,
  generateUniqueMaterialPairs,
  summarizePairwiseMatches,
  type RamanMode,
} from "./comparisonEngine";

function mode(
  materialId: string,
  id: string,
  shiftCm1: number,
  extras: Partial<RamanMode> = {},
): RamanMode {
  return {
    id,
    materialId,
    shiftCm1,
    evidenceType: "experimental",
    ...extras,
  };
}

describe("material-pair generation", () => {
  it("generates stable unique N choose 2 pairs without mutating the selection", () => {
    const selection = Object.freeze(["b", "a", "b", "c"]);

    expect(generateUniqueMaterialPairs(selection)).toEqual([
      ["b", "a"],
      ["b", "c"],
      ["a", "c"],
    ]);
    expect(selection).toEqual(["b", "a", "b", "c"]);
  });

  it("generates a stable rectangular cross product and removes self/reverse duplicates", () => {
    expect(
      generateCrossCollectionPairs(["b", "a", "b"], ["x", "a", "b", "y"]),
    ).toEqual([
      ["b", "x"],
      ["b", "a"],
      ["b", "y"],
      ["a", "x"],
      ["a", "y"],
    ]);
  });

  it("returns no pairs for empty and singleton selections", () => {
    expect(generateUniqueMaterialPairs([])).toEqual([]);
    expect(generateUniqueMaterialPairs(["only"])).toEqual([]);
  });
});

describe("pairwise matching", () => {
  const modes = [
    mode("right", "r-146", 146),
    mode("left", "l-130", 130),
    mode("right", "r-115", 115),
    mode("left", "l-100", 100),
  ];

  it("uses inclusive tolerance and deterministic shift ordering", () => {
    const matches = computeCrossCollectionMatches(
      ["left"],
      ["right"],
      modes,
      15,
    );

    expect(
      matches.map((match) => [
        match.modeA.id,
        match.modeB.id,
        match.deltaCm1,
        match.absoluteDeltaCm1,
        match.centerShiftCm1,
      ]),
    ).toEqual([
      ["l-100", "r-115", -15, 15, 107.5],
      ["l-130", "r-115", 15, 15, 122.5],
    ]);
    expect(
      matches.every(
        (match) => match.electrodynamicAnnotationReferences.length === 0,
      ),
    ).toBe(true);
  });

  it("excludes a difference just outside the tolerance", () => {
    expect(
      computeCrossCollectionMatches(["left"], ["right"], modes, 14.999),
    ).toEqual([]);
  });

  it("generates every unique within-selection pair once", () => {
    const exactModes = [
      mode("a", "a-100", 100),
      mode("b", "b-100", 100),
      mode("c", "c-100", 100),
    ];
    const matches = computeWithinSelectionMatches(
      ["a", "b", "a", "c"],
      exactModes,
      0,
    );

    expect(
      matches.map((match) => [match.materialAId, match.materialBId]),
    ).toEqual([
      ["a", "b"],
      ["a", "c"],
      ["b", "c"],
    ]);
  });

  it("deduplicates supplied reverse pairs while retaining first orientation", () => {
    const matches = computePairwiseMatches(
      [
        ["b", "a"],
        ["a", "b"],
        ["b", "b"],
      ],
      [mode("a", "a", 100), mode("b", "b", 100)],
      0,
    );

    expect(matches).toHaveLength(1);
    expect([matches[0].materialAId, matches[0].materialBId]).toEqual([
      "b",
      "a",
    ]);
  });

  it("rejects invalid tolerance and non-finite shifts", () => {
    expect(() => computePairwiseMatches([], [], -1)).toThrow(RangeError);
    expect(() => computePairwiseMatches([], [], Number.NaN)).toThrow(
      RangeError,
    );
    expect(() =>
      computePairwiseMatches(
        [["a", "b"]],
        [mode("a", "bad", Number.POSITIVE_INFINITY)],
        1,
      ),
    ).toThrow(RangeError);
  });
});

describe("pair summaries", () => {
  it("orders by match count, preserves first-pair order for ties, and reports delta bounds", () => {
    const modes = [
      mode("a", "a-100", 100),
      mode("a", "a-105", 105),
      mode("b", "b-102", 102),
      mode("c", "c-101", 101),
      mode("d", "d-101", 101),
    ];
    const matches = computePairwiseMatches(
      [
        ["c", "d"],
        ["a", "b"],
      ],
      modes,
      5,
    );
    const summaries = summarizePairwiseMatches(matches);

    expect(
      summaries.map((summary) => [
        summary.materialAId,
        summary.materialBId,
        summary.matchCount,
      ]),
    ).toEqual([
      ["a", "b", 2],
      ["c", "d", 1],
    ]);
    expect(summaries[0].minimumAbsoluteDeltaCm1).toBe(2);
    expect(summaries[0].maximumAbsoluteDeltaCm1).toBe(3);
  });

  it("returns an empty summary for no matches", () => {
    expect(summarizePairwiseMatches([])).toEqual([]);
  });
});

describe("shared-band clustering", () => {
  const sharedModes = [
    mode("a", "a-100", 100, {
      symmetry: "A-low",
      assignment: "lower candidate",
      sourceId: "source-a-low",
    }),
    mode("a", "a-104", 104, {
      symmetry: "A-high",
      assignment: "representative candidate",
      sourceId: "source-a",
    }),
    mode("b", "b-103", 103, {
      symmetry: "B",
      assignment: "mode B",
      sourceId: "source-shared",
    }),
    mode("c", "c-104", 104, {
      symmetry: "C",
      assignment: "mode C",
      sourceId: "source-shared",
    }),
    mode("a", "a-130", 130),
    mode("b", "b-132", 132),
    mode("c", "c-131", 131),
  ];

  it("counts each material once and chooses its peak nearest the band center", () => {
    const bands = clusterSharedBands(["a", "b", "c"], sharedModes, 4, 3);

    expect(bands).toHaveLength(2);
    expect(bands[0].participantCount).toBe(3);
    expect(bands[0].totalSelectedMaterialCount).toBe(3);
    expect(bands[0].participatingMaterialIds).toEqual(["a", "b", "c"]);
    expect(
      bands[0].representatives.map((representative) => representative.mode.id),
    ).toEqual(["a-104", "b-103", "c-104"]);
    expect(bands[0].minimumShiftCm1).toBe(103);
    expect(bands[0].maximumShiftCm1).toBe(104);
    expect(bands[0].spreadCm1).toBe(1);
    expect(bands[0].centerShiftCm1).toBeCloseTo(103.6666666667);
    expect(bands[0].symmetries).toEqual(["A-high", "B", "C"]);
    expect(bands[0].assignments).toEqual([
      "representative candidate",
      "mode B",
      "mode C",
    ]);
    expect(bands[0].sourceIds).toEqual(["source-a", "source-shared"]);
    expect(bands[0].electrodynamicAnnotationReferences).toEqual([]);
  });

  it("reports the unique complete selection size independently of participation", () => {
    const bands = clusterSharedBands(
      ["a", "b", "a", "c", "d"],
      [mode("a", "a-100", 100), mode("b", "b-100", 100)],
      0,
      2,
    );

    expect(bands).toHaveLength(1);
    expect(bands[0]).toMatchObject({
      participantCount: 2,
      totalSelectedMaterialCount: 4,
      participatingMaterialIds: ["a", "b"],
      electrodynamicAnnotationReferences: [],
    });
  });

  it("honors the minimum-participant threshold", () => {
    expect(clusterSharedBands(["a", "b", "c"], sharedModes, 4, 4)).toEqual([]);
  });

  it("uses inclusive band spread and does not merge tolerance chains", () => {
    const modes = [
      mode("a", "a-0", 0),
      mode("b", "b-10", 10),
      mode("c", "c-20", 20),
    ];

    expect(clusterSharedBands(["a", "b"], modes, 10, 2)).toHaveLength(1);
    expect(clusterSharedBands(["a", "b", "c"], modes, 10, 3)).toEqual([]);
  });

  it("is deterministic when mode input order changes", () => {
    const forward = clusterSharedBands(["a", "b", "c"], sharedModes, 4, 3);
    const reversed = clusterSharedBands(
      ["a", "b", "c"],
      [...sharedModes].reverse(),
      4,
      3,
    );

    expect(reversed).toEqual(forward);
  });

  it("deduplicates repeated mode records", () => {
    const duplicate = mode("a", "a-100", 100);
    const bands = clusterSharedBands(
      ["a", "b"],
      [duplicate, duplicate, mode("b", "b-100", 100)],
      0,
      2,
    );

    expect(bands).toHaveLength(1);
    expect(bands[0].participantCount).toBe(2);
    expect(bands[0].representatives).toHaveLength(2);
  });

  it("rejects invalid thresholds and tolerance", () => {
    expect(() => clusterSharedBands([], [], 1, 1)).toThrow(RangeError);
    expect(() => clusterSharedBands([], [], 1, 2.5)).toThrow(RangeError);
    expect(() => clusterSharedBands([], [], -1, 2)).toThrow(RangeError);
  });
});
