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
import { legacyMaterialEvidenceById, thzEvidenceSources } from "./thzEvidence";

const EXPECTED_SOURCE_AND_PHASE = {
  "bi-alpha-bi2o3": {
    name: "α-Bi₂O₃",
    phase: "Monoclinic (P2₁/c)",
    sourceId: "src-bi2o3-alpha-ri",
    evidenceType: "reference",
    modeCount: 9,
  },
  "bi-beta-bi2o3": {
    name: "β-Bi₂O₃",
    phase: "Tetragonal (P4₂₁c)",
    sourceId: "src-bi2o3-alpha-beta-nanowire",
    evidenceType: "reference",
    modeCount: 2,
  },
  "bi-gamma-bi2o3": {
    name: "γ-Bi₂O₃",
    phase: "BCC (I23, sillenite)",
    sourceId: "src-bi2o3-gamma-nano",
    evidenceType: "experimental",
    modeCount: 20,
  },
  "bi-bivo4": {
    name: "BiVO₄",
    phase: "Monoclinic scheelite (I2/a)",
    sourceId: "src-bivo4-ri",
    evidenceType: "reference",
    modeCount: 6,
  },
  "bi-bifeo3": {
    name: "BiFeO₃",
    phase: "Rhombohedral perovskite (R3c)",
    sourceId: "src-bifeo3-raman",
    evidenceType: "reference",
    modeCount: 9,
  },
  "bi-bi2s3": {
    name: "Bi₂S₃",
    phase: "Orthorhombic (Pbnm)",
    sourceId: "src-bi2s3-bulk-qd",
    evidenceType: "experimental",
    modeCount: 3,
  },
  "bi-bi2te3": {
    name: "Bi₂Te₃",
    phase: "Rhombohedral (R-3m)",
    sourceId: "src-bichalcogenide-ri",
    evidenceType: "experimental",
    modeCount: 3,
  },
  "bi-bi2se3": {
    name: "Bi₂Se₃",
    phase: "Rhombohedral (R-3m)",
    sourceId: "src-bichalcogenide-ri",
    evidenceType: "experimental",
    modeCount: 3,
  },
  "mg-mgco3": {
    name: "MgCO₃",
    phase: "Rhombohedral (R-3c), magnesite",
    sourceId: "src-mgco3-raman",
    evidenceType: "experimental",
    modeCount: 4,
  },
  "mg-mgso4-7h2o": {
    name: "MgSO₄·7H₂O",
    phase: "Orthorhombic (P2₁2₁2₁), epsomite",
    sourceId: "src-epsomite-raman",
    evidenceType: "experimental",
    modeCount: 15,
  },
  "mg-mg2sio4": {
    name: "Mg₂SiO₄",
    phase: "Orthorhombic (Pbnm), forsterite",
    sourceId: "src-forsterite-raman",
    evidenceType: "experimental",
    modeCount: 11,
  },
  "mg-mgal2o4": {
    name: "MgAl₂O₄",
    phase: "Cubic (Fd-3m), spinel",
    sourceId: "src-mgal2o4-ri",
    evidenceType: "experimental",
    modeCount: 5,
  },
  "mg-mgtio3": {
    name: "MgTiO₃",
    phase: "Rhombohedral (R-3), ilmenite",
    sourceId: "src-mgtio3-raman",
    evidenceType: "experimental",
    modeCount: 10,
  },
  "mg-mgwo4": {
    name: "MgWO₄",
    phase: "Monoclinic (P2/c), wolframite",
    sourceId: "src-mgwo4-raman",
    evidenceType: "experimental",
    modeCount: 18,
  },
  "mg-mgo": {
    name: "MgO",
    phase: "Cubic (Fm-3m), periclase",
    sourceId: "src-mgo-raman-surface",
    evidenceType: "experimental",
    modeCount: 0,
  },
} as const;

const EXPECTED_PRIMARY_LINKS = {
  "src-bi2o3-alpha-ri": "https://doi.org/10.1016/0022-2860(94)08160-3",
  "src-bi2o3-alpha-beta-nanowire": "https://doi.org/10.1002/chem.201001684",
  "src-bi2o3-gamma-nano": "https://doi.org/10.3390/nano10061023",
  "src-bivo4-ri": "https://doi.org/10.1002/jrs.1499",
  "src-bifeo3-raman": "https://doi.org/10.1103/PhysRevB.81.064110",
  "src-bi2s3-bulk-qd": "https://doi.org/10.1021/jp509636n",
  "src-bichalcogenide-ri": "https://doi.org/10.1002/pssb.2220840226",
  "src-mgco3-raman": "https://doi.org/10.1007/BF03052736",
  "src-epsomite-raman": "https://doi.org/10.1016/j.gca.2006.05.022",
  "src-forsterite-raman": "https://msaweb.org/AmMin/AM75/AM75_109.pdf",
  "src-mgal2o4-ri": "https://doi.org/10.1016/0022-3697(73)90058-9",
  "src-mgtio3-raman": "https://doi.org/10.2138/am.2008.2490",
  "src-mgwo4-raman": "https://doi.org/10.1103/PhysRevB.83.214112",
  "src-mgo-raman-surface": "https://doi.org/10.1039/D3RA04492K",
} as const;

describe("Bi × Mg 2026-07-22 generic preset adapter", () => {
  it("adapts the complete corrected material and mode inventory", () => {
    expect(biMgMaterialPhases).toHaveLength(15);
    expect(biMgSpectra).toHaveLength(15);
    expect(biMgModes).toHaveLength(118);
    expect(new Set(biMgMaterialPhases.map(({ id }) => id)).size).toBe(15);
    expect(new Set(biMgModes.map(({ id }) => id)).size).toBe(118);

    const adaptedContract = Object.fromEntries(
      biMgMaterialPhases.map((material) => {
        const spectrum = biMgSpectra.find(
          ({ materialId }) => materialId === material.id,
        );
        expect(spectrum).toBeDefined();

        return [
          material.id,
          {
            name: material.name,
            phase: material.phase,
            sourceId: spectrum?.sourceIds[0],
            evidenceType: spectrum?.evidenceType,
            modeCount: spectrum?.modes.length,
          },
        ];
      }),
    );

    expect(adaptedContract).toEqual(EXPECTED_SOURCE_AND_PHASE);
  });

  it("links every displayed mode and zero-mode phase to a primary record", () => {
    const sourceById = new Map(
      thzEvidenceSources.map((source) => [source.id, source]),
    );

    expect(
      Object.fromEntries(
        Object.entries(EXPECTED_PRIMARY_LINKS).map(([id]) => [
          id,
          sourceById.get(id)?.permanentUrl,
        ]),
      ),
    ).toEqual(EXPECTED_PRIMARY_LINKS);

    for (const spectrum of biMgSpectra) {
      expect(spectrum.sourceIds).toHaveLength(1);
      expect(sourceById.has(spectrum.sourceIds[0])).toBe(true);
      for (const mode of spectrum.modes) {
        expect(mode.sourceId).toBe(spectrum.sourceIds[0]);
        expect(mode.evidenceType).toBe(spectrum.evidenceType);
      }
    }
  });

  it("keeps source-linked provisional subsets visibly provisional", () => {
    expect(
      legacyMaterialEvidenceById.get("bi-alpha-bi2o3")?.conditions?.notes,
    ).toMatch(/provisional/i);
    expect(
      legacyMaterialEvidenceById.get("bi-beta-bi2o3")?.conditions?.notes,
    ).toMatch(/not a complete canonical spectrum/i);
    expect(
      legacyMaterialEvidenceById.get("bi-bivo4")?.conditions?.notes,
    ).toMatch(/transcription remains/i);
    expect(
      legacyMaterialEvidenceById.get("bi-bifeo3")?.conditions?.notes,
    ).toMatch(/subset remains conservative/i);
  });

  it("locks the resolved MgWO4 and first-order-inactive bulk MgO metadata", () => {
    const mgwo4 = legacyMaterialEvidenceById.get("mg-mgwo4");
    const mgo = legacyMaterialEvidenceById.get("mg-mgo");

    expect(mgwo4).toMatchObject({
      phaseSourceIds: ["src-mgwo4-raman", "src-mgwo4-phase-2026"],
      ramanSourceIds: ["src-mgwo4-raman"],
      spectrumLabel:
        "Ambient monoclinic P2/c MgWO4 single-crystal Raman spectrum",
      conditions: {
        sampleForm: "flux-grown single crystal",
      },
    });
    expect(mgwo4?.conditions?.notes).toMatch(
      /tetragonal product is a separate phase record/i,
    );

    expect(mgo).toMatchObject({
      phaseSourceIds: ["src-mgo-raman-surface", "src-mgo-thz-low"],
      ramanSourceIds: ["src-mgo-raman-surface"],
      spectrumLabel: "Canonical bulk MgO · first-order Raman inactive",
      conditions: {
        sampleForm: "ideal bulk rock-salt phase",
      },
    });
    expect(
      biMgSpectra.find(({ materialId }) => materialId === "mg-mgo")?.modes,
    ).toEqual([]);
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

  it("loads the full-spectrum generic comparison session", () => {
    expect(biMgDefaultSession.presetId).toBe("bi-mg");
    expect(biMgDefaultSession.selectedMaterialIds).toHaveLength(15);
    expect(biMgDefaultSession.toleranceCm1).toBe(TOLERANCE);
    expect(biMgDefaultSession.frequencyRangeCm1).toEqual([0, 3450]);
    expect(biMgDefaultSession.propertyFilters).toEqual([]);
  });

  it("reproduces every corrected cross-collection overlap exactly", () => {
    expect(computeBiMgOverlaps()).toEqual(computeOverlaps());
    expect(computeBiMgMatches()).toHaveLength(117);
  });

  it.each([
    [0, 3],
    [13, 99],
    [14, 108],
    [15, 117],
    [16, 123],
  ])("locks the %s cm⁻¹ tolerance boundary", (toleranceCm1, count) => {
    expect(computeBiMgMatches(toleranceCm1)).toHaveLength(count);
  });
});
