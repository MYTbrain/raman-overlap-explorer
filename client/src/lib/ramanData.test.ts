import { describe, expect, it } from "vitest";

import {
  TOLERANCE,
  bismuthCompounds,
  computeOverlaps,
  getOverlappingPairs,
  magnesiumCompounds,
} from "./ramanData";

const EXPECTED_BISMUTH_MODE_COUNTS = {
  "α-Bi₂O₃": 9,
  "β-Bi₂O₃": 2,
  "γ-Bi₂O₃": 8,
  "BiVO₄": 6,
  "BiFeO₃": 9,
  "Bi₂S₃": 4,
  "Bi₂Te₃": 3,
  "Bi₂Se₃": 3,
};

const EXPECTED_MAGNESIUM_MODE_COUNTS = {
  "MgCO₃": 4,
  "MgSO₄·7H₂O": 5,
  "Mg₂SiO₄": 11,
  "MgAl₂O₄": 5,
  "MgTiO₃": 5,
  "MgWO₄": 4,
  MgO: 4,
};

const EXPECTED_MATRIX = [
  [1, 2, 3, 1, 3, 1, 2],
  [0, 0, 2, 1, 1, 0, 0],
  [1, 2, 3, 0, 1, 1, 2],
  [2, 1, 4, 0, 2, 2, 1],
  [1, 2, 5, 1, 2, 1, 1],
  [0, 0, 2, 0, 1, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 1, 0, 0, 0, 0],
];

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );

  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

describe("Bi × Mg Raman regression baseline", () => {
  it("preserves the material and Raman-mode inventory", () => {
    expect(bismuthCompounds).toHaveLength(8);
    expect(magnesiumCompounds).toHaveLength(7);

    expect(
      Object.fromEntries(
        bismuthCompounds.map((compound) => [
          compound.name,
          compound.modes.length,
        ]),
      ),
    ).toEqual(EXPECTED_BISMUTH_MODE_COUNTS);
    expect(
      Object.fromEntries(
        magnesiumCompounds.map((compound) => [
          compound.name,
          compound.modes.length,
        ]),
      ),
    ).toEqual(EXPECTED_MAGNESIUM_MODE_COUNTS);

    expect(
      bismuthCompounds.reduce(
        (total, compound) => total + compound.modes.length,
        0,
      ),
    ).toBe(44);
    expect(
      magnesiumCompounds.reduce(
        (total, compound) => total + compound.modes.length,
        0,
      ),
    ).toBe(38);
  });

  it("preserves all default cross-collection overlap totals", () => {
    const overlaps = computeOverlaps();

    expect(TOLERANCE).toBe(15);
    expect(overlaps).toHaveLength(56);
    expect(getOverlappingPairs(overlaps)).toHaveLength(32);
  });

  it("preserves the exact rectangular overlap matrix", () => {
    const overlaps = computeOverlaps();
    const matrix = bismuthCompounds.map((bismuth) =>
      magnesiumCompounds.map(
        (magnesium) =>
          overlaps.filter(
            (overlap) =>
              overlap.materialAName === bismuth.name &&
              overlap.materialBName === magnesium.name,
          ).length,
      ),
    );

    expect(bismuthCompounds.map(({ name }) => name)).toEqual(
      Object.keys(EXPECTED_BISMUTH_MODE_COUNTS),
    );
    expect(magnesiumCompounds.map(({ name }) => name)).toEqual(
      Object.keys(EXPECTED_MAGNESIUM_MODE_COUNTS),
    );
    expect(matrix).toEqual(EXPECTED_MATRIX);
  });

  it.each([
    [0, 2],
    [13, 54],
    [14, 56],
    [15, 56],
    [16, 58],
  ])("finds %i cm⁻¹ tolerance overlaps exactly", (tolerance, count) => {
    expect(computeOverlaps(tolerance)).toHaveLength(count);
  });

  it("preserves the two exact-frequency matches", () => {
    const exactMatches = computeOverlaps(0)
      .map((overlap) => [
        overlap.materialAName,
        overlap.shiftACm1,
        overlap.materialBName,
        overlap.shiftBCm1,
      ])
      .sort();

    expect(exactMatches).toEqual(
      [
        ["α-Bi₂O₃", 213, "MgCO₃", 213],
        ["γ-Bi₂O₃", 450, "MgSO₄·7H₂O", 450],
      ].sort(),
    );
  });

  it("keeps signed and absolute frequency differences consistent", () => {
    for (const overlap of computeOverlaps()) {
      expect(overlap.deltaCm1).toBe(overlap.shiftACm1 - overlap.shiftBCm1);
      expect(overlap.absoluteDeltaCm1).toBe(Math.abs(overlap.deltaCm1));
      expect(overlap.absoluteDeltaCm1).toBeLessThanOrEqual(TOLERANCE);
    }
  });

  it("preserves the canonical complete match set", async () => {
    const canonicalMatches = computeOverlaps()
      .map((overlap) =>
        JSON.stringify({
          biCompound: overlap.materialAName,
          biFormula: overlap.materialAFormula,
          biFreq: overlap.shiftACm1,
          biSymmetry: overlap.symmetryA,
          biAssignment: overlap.assignmentA,
          mgCompound: overlap.materialBName,
          mgFormula: overlap.materialBFormula,
          mgFreq: overlap.shiftBCm1,
          mgSymmetry: overlap.symmetryB,
          mgAssignment: overlap.assignmentB,
          deltaFreq: overlap.deltaCm1,
          absDelta: overlap.absoluteDeltaCm1,
        }),
      )
      .sort()
      .join("\n");

    expect(await sha256(canonicalMatches)).toBe(
      "fbaa2c6fe17518a178d1985616d92b3fcbc75dbc22509a5a5095fa7f18398c61",
    );
  });
});
