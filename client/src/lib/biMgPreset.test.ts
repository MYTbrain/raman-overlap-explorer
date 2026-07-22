import { describe, expect, it } from "vitest";

import {
  biMgCollections,
  biMgDefaultSession,
  biMgMaterialPhases,
  biMgModes,
  biMgPreset,
  biMgSpectra,
  computeBiMgMatches,
  computeBiMgOverlaps,
} from "./biMgPreset";
import { TOLERANCE, computeOverlaps } from "./ramanData";

describe("Bi × Mg generic preset adapter", () => {
  it("preserves the complete material and mode inventory", () => {
    expect(biMgMaterialPhases).toHaveLength(15);
    expect(biMgSpectra).toHaveLength(15);
    expect(biMgModes).toHaveLength(82);
    expect(new Set(biMgMaterialPhases.map(({ id }) => id)).size).toBe(15);
    expect(new Set(biMgModes.map(({ id }) => id)).size).toBe(82);
  });

  it("defines the two populated cross-collection groups", () => {
    expect(
      biMgCollections.map(({ id, materialIds }) => [id, materialIds.length]),
    ).toEqual([
      ["bismuth", 8],
      ["magnesium", 7],
    ]);
    expect(
      biMgCollections.flatMap(({ unresolvedSeeds }) => unresolvedSeeds),
    ).toEqual([]);
    expect(biMgPreset.kind).toBe("cross-collection");
    expect(biMgPreset.defaultToleranceCm1).toBe(15);
  });

  it("loads a typed default comparison session", () => {
    expect(biMgDefaultSession.presetId).toBe("bi-mg");
    expect(biMgDefaultSession.selectedMaterialIds).toHaveLength(15);
    expect(biMgDefaultSession.toleranceCm1).toBe(TOLERANCE);
    expect(biMgDefaultSession.frequencyRangeCm1).toEqual([0, 1150]);
    expect(biMgDefaultSession.propertyFilters).toEqual([]);
  });

  it("reproduces every default legacy overlap exactly", () => {
    expect(computeBiMgOverlaps()).toEqual(computeOverlaps());
    expect(computeBiMgMatches()).toHaveLength(56);
  });

  it.each([
    [0, 2],
    [13, 54],
    [14, 56],
    [15, 56],
    [16, 58],
  ])("preserves the %i cm⁻¹ tolerance boundary", (toleranceCm1, count) => {
    expect(computeBiMgMatches(toleranceCm1)).toHaveLength(count);
  });
});
