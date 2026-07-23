import { describe, expect, it } from "vitest";

import {
  TOLERANCE,
  bismuthCompounds,
  computeOverlaps,
  getOverlappingPairs,
  magnesiumCompounds,
} from "./ramanData";

const EXPECTED_BISMUTH_INVENTORY = {
  "α-Bi₂O₃": {
    structure: "Monoclinic (P2₁/c)",
    modes: [
      [89, "Ag"],
      [120, "Ag"],
      [153, "Ag"],
      [213, "Ag"],
      [282, "Ag"],
      [309, "Ag"],
      [370, "Ag"],
      [449, "Ag"],
      [510, "Ag"],
    ],
  },
  "β-Bi₂O₃": {
    structure: "Tetragonal (P4₂₁c)",
    modes: [
      [122, "A₁"],
      [313, "B₂"],
    ],
  },
  "γ-Bi₂O₃": {
    structure: "BCC (I23, sillenite)",
    modes: [
      [81, "A"],
      [89, "A"],
      [111, "E/F"],
      [125, "E"],
      [141, "A"],
      [157, "A"],
      [206, "F"],
      [257, "E"],
      [281, "A"],
      [312, "A"],
      [344, "F"],
      [381, "E"],
      [436, "F"],
      [448, "E"],
      [481, "—"],
      [494, "F"],
      [528, "A"],
      [567, "—"],
      [614, "E"],
      [628, "F"],
    ],
  },
  "BiVO₄": {
    structure: "Monoclinic scheelite (I2/a)",
    modes: [
      [129, "Ag"],
      [212, "Ag"],
      [334, "Ag"],
      [371, "Bg"],
      [716, "Bg"],
      [828, "Ag"],
    ],
  },
  "BiFeO₃": {
    structure: "Rhombohedral perovskite (R3c)",
    modes: [
      [152, "A₁(TO)"],
      [177, "A₁(TO)"],
      [224, "A₁(TO)"],
      [270, "E(TO)"],
      [299, "E(TO)"],
      [355, "E(TO)"],
      [473, "E(TO)"],
      [554, "E(TO)"],
      [618, "E(TO)"],
    ],
  },
  "Bi₂S₃": {
    structure: "Orthorhombic (Pbnm)",
    modes: [
      [186, "Ag"],
      [236, "Ag"],
      [259, "B₁g"],
    ],
  },
  "Bi₂Te₃": {
    structure: "Rhombohedral (R-3m)",
    modes: [
      [62.5, "A¹₁g"],
      [102, "E²g"],
      [134, "A²₁g"],
    ],
  },
  "Bi₂Se₃": {
    structure: "Rhombohedral (R-3m)",
    modes: [
      [72, "A¹₁g"],
      [131, "E²g"],
      [174, "A²₁g"],
    ],
  },
} as const;

const EXPECTED_MAGNESIUM_INVENTORY = {
  "MgCO₃": {
    structure: "Rhombohedral (R-3c), magnesite",
    modes: [
      [212, "Eg"],
      [332, "Eg"],
      [735, "Eg"],
      [1096, "A₁g"],
    ],
  },
  "MgSO₄·7H₂O": {
    structure: "Orthorhombic (P2₁2₁2₁), epsomite",
    modes: [
      [154, "—"],
      [245, "—"],
      [369, "—"],
      [447, "—"],
      [459, "—"],
      [470, "—"],
      [612, "—"],
      [984.1, "—"],
      [1061, "—"],
      [1095, "—"],
      [1134, "—"],
      [1672, "—"],
      [3217, "—"],
      [3303, "—"],
      [3425, "—"],
    ],
  },
  "Mg₂SiO₄": {
    structure: "Orthorhombic (Pbnm), forsterite",
    modes: [
      [183, "Ag"],
      [227, "Ag"],
      [305, "Ag"],
      [329, "Ag"],
      [340, "Ag"],
      [424, "Ag"],
      [546, "Ag"],
      [609, "Ag"],
      [826, "Ag"],
      [856, "Ag"],
      [966, "Ag"],
    ],
  },
  "MgAl₂O₄": {
    structure: "Cubic (Fd-3m), spinel",
    modes: [
      [311, "T₂g"],
      [410, "Eg"],
      [492, "T₂g"],
      [671, "T₂g"],
      [772, "A₁g"],
    ],
  },
  "MgTiO₃": {
    structure: "Rhombohedral (R-3), ilmenite",
    modes: [
      [224, "Eg"],
      [281, "Ag"],
      [306, "Eg"],
      [327, "Ag"],
      [352, "Ag"],
      [397, "Eg"],
      [485, "Eg"],
      [487, "Ag"],
      [641, "Eg"],
      [714, "Ag"],
    ],
  },
  "MgWO₄": {
    structure: "Monoclinic (P2/c), wolframite",
    modes: [
      [97.4, "Bg"],
      [155.9, "Ag"],
      [185.1, "Bg"],
      [215, "Bg"],
      [266.7, "Bg"],
      [277.1, "Ag"],
      [294.1, "Ag"],
      [313.9, "Bg"],
      [351.9, "Ag"],
      [384.8, "Bg"],
      [405.2, "Bg"],
      [420.4, "Ag"],
      [518.1, "Bg"],
      [551.6, "Ag"],
      [683.9, "Bg"],
      [713.2, "Ag"],
      [808.5, "Bg"],
      [916.8, "Ag"],
    ],
  },
  MgO: {
    structure: "Cubic (Fm-3m), periclase",
    modes: [],
  },
} as const;

const EXPECTED_MATRIX = [
  [1, 4, 2, 1, 3, 9, 0],
  [0, 0, 1, 1, 2, 1, 0],
  [2, 9, 5, 3, 9, 13, 0],
  [2, 1, 4, 0, 3, 3, 0],
  [1, 5, 6, 1, 6, 9, 0],
  [0, 2, 2, 0, 1, 2, 0],
  [0, 0, 0, 0, 0, 1, 0],
  [0, 0, 1, 0, 0, 1, 0],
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

function inventoryOf(
  compounds: typeof bismuthCompounds | typeof magnesiumCompounds,
) {
  return Object.fromEntries(
    compounds.map((compound) => [
      compound.name,
      {
        structure: compound.structure,
        modes: compound.modes.map(({ freq, symmetry }) => [freq, symmetry]),
      },
    ]),
  );
}

describe("Bi × Mg 2026-07-22 source-backed Raman corpus", () => {
  it("locks the exact corrected phase and mode inventories", () => {
    expect(bismuthCompounds).toHaveLength(8);
    expect(magnesiumCompounds).toHaveLength(7);
    expect(inventoryOf(bismuthCompounds)).toEqual(EXPECTED_BISMUTH_INVENTORY);
    expect(inventoryOf(magnesiumCompounds)).toEqual(
      EXPECTED_MAGNESIUM_INVENTORY,
    );

    expect(
      Object.fromEntries(
        bismuthCompounds.map(({ name, modes }) => [name, modes.length]),
      ),
    ).toEqual({
      "α-Bi₂O₃": 9,
      "β-Bi₂O₃": 2,
      "γ-Bi₂O₃": 20,
      "BiVO₄": 6,
      "BiFeO₃": 9,
      "Bi₂S₃": 3,
      "Bi₂Te₃": 3,
      "Bi₂Se₃": 3,
    });
    expect(
      Object.fromEntries(
        magnesiumCompounds.map(({ name, modes }) => [name, modes.length]),
      ),
    ).toEqual({
      "MgCO₃": 4,
      "MgSO₄·7H₂O": 15,
      "Mg₂SiO₄": 11,
      "MgAl₂O₄": 5,
      "MgTiO₃": 10,
      "MgWO₄": 18,
      MgO: 0,
    });

    expect(
      bismuthCompounds.reduce(
        (total, compound) => total + compound.modes.length,
        0,
      ),
    ).toBe(55);
    expect(
      magnesiumCompounds.reduce(
        (total, compound) => total + compound.modes.length,
        0,
      ),
    ).toBe(63);
  });

  it("locks the corrected default overlap and participating-pair totals", () => {
    const overlaps = computeOverlaps();

    expect(TOLERANCE).toBe(15);
    expect(overlaps).toHaveLength(117);
    expect(getOverlappingPairs(overlaps)).toHaveLength(34);
  });

  it("locks the exact corrected rectangular overlap matrix", () => {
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
      Object.keys(EXPECTED_BISMUTH_INVENTORY),
    );
    expect(magnesiumCompounds.map(({ name }) => name)).toEqual(
      Object.keys(EXPECTED_MAGNESIUM_INVENTORY),
    );
    expect(matrix).toEqual(EXPECTED_MATRIX);
  });

  it.each([
    [0, 3],
    [13, 99],
    [14, 108],
    [15, 117],
    [16, 123],
  ])("finds %s cm⁻¹ tolerance overlaps exactly", (tolerance, count) => {
    expect(computeOverlaps(tolerance)).toHaveLength(count);
  });

  it("includes the four exact 15 cm⁻¹ boundary matches", () => {
    const boundaryMatches = computeOverlaps(15)
      .filter(({ absoluteDeltaCm1 }) => absoluteDeltaCm1 === 15)
      .map((overlap) => [
        overlap.materialAName,
        overlap.shiftACm1,
        overlap.materialBName,
        overlap.shiftBCm1,
      ])
      .sort();

    expect(boundaryMatches).toEqual(
      [
        ["BiFeO₃", 355, "Mg₂SiO₄", 340],
        ["BiVO₄", 212, "Mg₂SiO₄", 227],
        ["γ-Bi₂O₃", 312, "MgTiO₃", 327],
        ["γ-Bi₂O₃", 344, "Mg₂SiO₄", 329],
      ].sort(),
    );
  });

  it("locks the three exact-frequency matches", () => {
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
        ["BiFeO₃", 224, "MgTiO₃", 224],
        ["BiVO₄", 212, "MgCO₃", 212],
        ["γ-Bi₂O₃", 281, "MgTiO₃", 281],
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

  it("locks the complete corrected match payload", async () => {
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
      "c020c47edb4191244293a5b62260b0aee28a0c257a9faf13128c5f00f0da3aae",
    );
  });
});
