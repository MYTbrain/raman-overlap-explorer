import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type {
  MaterialPhase,
  PairwiseModeMatch,
  RamanMode,
} from "@/lib/comparisonEngine";
import {
  ActivePairScatterView,
  buildActivePairScatterModel,
  buildFrequencyTicks,
  colorForRamanShift,
} from "./ActivePairScatterView";

function mode(
  materialId: string,
  id: string,
  shiftCm1: number,
  symmetry?: string,
): RamanMode {
  return {
    id,
    materialId,
    shiftCm1,
    symmetry,
    assignment: `assignment ${id}`,
    evidenceType: "experimental",
    sourceId: `source-${materialId}`,
  };
}

function match(
  materialAId: string,
  materialBId: string,
  shiftA: number,
  shiftB: number,
  suffix: string,
): PairwiseModeMatch {
  const modeA = mode(materialAId, `${materialAId}-${suffix}`, shiftA, "Ag");
  const modeB = mode(materialBId, `${materialBId}-${suffix}`, shiftB, "Bg");
  const deltaCm1 = shiftA - shiftB;
  return {
    id: `match-${suffix}`,
    materialAId,
    materialBId,
    modeA,
    modeB,
    deltaCm1,
    absoluteDeltaCm1: Math.abs(deltaCm1),
    centerShiftCm1: (shiftA + shiftB) / 2,
    electrodynamicAnnotationReferences: [],
  };
}

function material(id: string, formula: string): MaterialPhase {
  return {
    id,
    name: `Material ${id.toUpperCase()}`,
    formula,
    aliases: [],
    elements: [],
    materialClass: [],
    collectionIds: [],
  };
}

describe("active-pair scatter model", () => {
  const matches = [
    match("a", "b", 100, 104, "forward"),
    match("b", "a", 205, 200, "reverse"),
    match("a", "c", 300, 302, "other-pair"),
    match("a", "b", 700, 705, "outside-range"),
  ];

  it("plots every in-range match for only the active pair and preserves axis orientation", () => {
    const model = buildActivePairScatterModel(["a", "b"], matches, [0, 500]);

    expect(
      model.points.map(({ id, xCm1, yCm1, deltaCm1 }) => [
        id,
        xCm1,
        yCm1,
        deltaCm1,
      ]),
    ).toEqual([
      ["match-forward", 100, 104, -4],
      ["match-reverse", 200, 205, -5],
    ]);
    expect(model.points[0].xThz).toBeCloseTo(2.99792458);
    expect(model.points[0].yThz).toBeCloseTo(3.1178414632);
  });

  it("builds top-pair context from the current range without leaking excluded matches", () => {
    const model = buildActivePairScatterModel(["a", "b"], matches, [0, 500]);

    expect(
      model.topPairs.map(({ materialAId, materialBId, matchCount }) => [
        materialAId,
        materialBId,
        matchCount,
      ]),
    ).toEqual([
      ["a", "b", 2],
      ["a", "c", 1],
    ]);
  });

  it("uses stable scientific ticks and the original low-to-high color semantics", () => {
    expect(buildFrequencyTicks([0, 1200])).toEqual([
      0, 200, 400, 600, 800, 1000, 1200,
    ]);
    expect(buildFrequencyTicks([110, 410])).toEqual([
      150, 200, 250, 300, 350, 400,
    ]);
    expect([
      colorForRamanShift(100),
      colorForRamanShift(200),
      colorForRamanShift(400),
      colorForRamanShift(600),
      colorForRamanShift(800),
      colorForRamanShift(1000),
    ]).toEqual([
      "#a78bfa",
      "#38bdf8",
      "#34d399",
      "#fbbf24",
      "#f97316",
      "#ef4444",
    ]);
  });
});

describe("active-pair scatter presentation", () => {
  it("renders a wide dual-unit chart, evidence-rich point labels, and top-pair context", () => {
    const matches = [
      match("a", "b", 100, 104, "one"),
      match("a", "b", 200, 205, "two"),
      match("a", "c", 300, 302, "other"),
    ];
    const materialById = new Map([
      ["a", material("a", "A₂")],
      ["b", material("b", "B₃")],
      ["c", material("c", "C")],
    ]);
    const markup = renderToStaticMarkup(
      <ActivePairScatterView
        activePair={["a", "b"]}
        matches={matches}
        materialById={materialById}
        colorById={
          new Map([
            ["a", "#f59e0b"],
            ["b", "#10b981"],
          ])
        }
        frequencyRangeCm1={[0, 1200]}
      />,
    );

    expect(markup).toContain('viewBox="0 0 1280 500"');
    expect(markup).toContain("2 visible matches");
    expect(markup).toContain("cm⁻¹");
    expect(markup).toContain("THz");
    expect(markup).toContain("equal shift · x = y");
    expect(markup).toContain("point color · mean pair frequency");
    expect(markup).toContain("absolute shift difference 4 cm⁻¹");
    expect(markup).toContain("Top pairs · current range and tolerance");
    expect(markup).toContain("assignment a-one");
  });
});
