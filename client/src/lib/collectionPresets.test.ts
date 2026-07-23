import { describe, expect, it } from "vitest";

import {
  collectionSeedCuration,
  collectionSeedLabels,
  comparisonPresets,
  materialCollections,
  neutralPresetMaterialIds,
} from "./collectionPresets";
import { SCIENTIFIC_MATERIAL_IDS } from "./scientificCorpus";

const expectedSeeds = {
  "12d8ba7d": [
    "O",
    "Si",
    "Al",
    "O₂",
    "Fe",
    "OSi",
    "H",
    "O₂Si",
    "Mg",
    "AlO",
    "FeO",
    "Mn",
    "NO₂",
    "Al₂Mg",
    "He",
    "MgO",
    "Fe₂",
    "Al₂O",
    "Mg₂O",
    "FeP₂",
    "MnN",
    "PSi",
    "Si₃",
    "FeN",
    "OP",
    "O₂P",
    "Mg₂",
    "FeMgN",
    "HeP",
    "Mn₂Si",
    "AlFeMn",
    "MnOSi",
    "Mn₂O",
    "AlFeO",
    "FeMgO",
    "HP₂",
    "FeNO",
    "AlPSi",
    "MgP₂",
  ],
  "499e563f": ["Zn", "Al", "H", "Zn₂", "H₂", "AlH₂", "HZn"],
  "86a2fa56": [
    "Al",
    "Cu",
    "Ga",
    "AlH₂",
    "Zn",
    "H₂",
    "AlH",
    "H",
    "Ga₂",
    "C",
    "C₂",
    "H₃",
  ],
  e14f067b: ["Si", "H₂", "H", "Fe₂Si", "Ni", "FeS", "Fe", "SSi₂", "Si₃", "NiS"],
} as const;

describe("material collection manifests", () => {
  it("preserves the four stable labels and exact seed order", () => {
    expect(collectionSeedLabels).toEqual(expectedSeeds);
    expect(materialCollections.map(({ label }) => label)).toEqual([
      "12d8ba7d",
      "499e563f",
      "86a2fa56",
      "e14f067b",
    ]);
    expect(
      materialCollections.map(({ seedLabels }) => seedLabels.length),
    ).toEqual([39, 7, 12, 10]);

    for (const collection of materialCollections) {
      expect(collection.seedLabels).toEqual(
        expectedSeeds[collection.id as keyof typeof expectedSeeds],
      );
      expect(collection.id).toBe(collection.label);
      expect(collection.label).toMatch(/^[0-9a-f]{8}$/u);
      for (const seedLabel of collection.seedLabels) {
        expect(seedLabel.normalize("NFC")).toBe(seedLabel);
      }
    }
  });

  it("records one ordered curation decision for every seed", () => {
    expect(collectionSeedCuration).toHaveLength(68);

    for (const collection of materialCollections) {
      const records = collectionSeedCuration.filter(
        ({ collectionId }) => collectionId === collection.id,
      );
      expect(records.map(({ seedLabel }) => seedLabel)).toEqual(
        collection.seedLabels,
      );
      expect(records.map(({ seedIndex }) => seedIndex)).toEqual(
        collection.seedLabels.map((_, index) => index),
      );
      expect(records.every(({ rationale }) => rationale.length > 20)).toBe(
        true,
      );
    }
  });

  it("represents all curation states without loading non-resolved seeds", () => {
    expect(new Set(collectionSeedCuration.map(({ state }) => state))).toEqual(
      new Set(["resolved", "ambiguous", "unresolved", "excluded-with-reason"]),
    );
    expect(
      Object.fromEntries(
        ["resolved", "ambiguous", "unresolved", "excluded-with-reason"].map(
          (state) => [
            state,
            collectionSeedCuration.filter((record) => record.state === state)
              .length,
          ],
        ),
      ),
    ).toEqual({
      resolved: 18,
      ambiguous: 3,
      unresolved: 41,
      "excluded-with-reason": 6,
    });

    for (const collection of materialCollections) {
      const records = collectionSeedCuration.filter(
        ({ collectionId }) => collectionId === collection.id,
      );
      const resolvedIds = records.flatMap((record) =>
        record.state === "resolved"
          ? (record.materialIds ??
            (record.materialId ? [record.materialId] : []))
          : [],
      );
      const unresolvedSeeds = records.flatMap((record) =>
        record.state === "unresolved" || record.state === "ambiguous"
          ? [record.seedLabel]
          : [],
      );

      expect(collection.materialIds).toEqual(Array.from(new Set(resolvedIds)));
      expect(collection.unresolvedSeeds).toEqual(unresolvedSeeds);
    }
    expect(
      materialCollections.map(({ materialIds }) => materialIds.length),
    ).toEqual([12, 7, 11, 9]);
  });

  it("reuses canonical records across collection memberships", () => {
    expect(neutralPresetMaterialIds).toEqual({
      "12d8ba7d": [
        SCIENTIFIC_MATERIAL_IDS.silicon,
        SCIENTIFIC_MATERIAL_IDS.amorphousSilicon,
        SCIENTIFIC_MATERIAL_IDS.corundum,
        SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
        SCIENTIFIC_MATERIAL_IDS.hematite,
        SCIENTIFIC_MATERIAL_IDS.magnetite,
        SCIENTIFIC_MATERIAL_IDS.quartz,
        SCIENTIFIC_MATERIAL_IDS.cristobalite,
        SCIENTIFIC_MATERIAL_IDS.coesite,
        SCIENTIFIC_MATERIAL_IDS.stishovite,
        SCIENTIFIC_MATERIAL_IDS.pyrolusite,
        SCIENTIFIC_MATERIAL_IDS.hausmannite,
      ],
      "499e563f": [
        SCIENTIFIC_MATERIAL_IDS.zinc,
        SCIENTIFIC_MATERIAL_IDS.zincOxide,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideSphalerite,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite,
        SCIENTIFIC_MATERIAL_IDS.corundum,
        SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
        SCIENTIFIC_MATERIAL_IDS.hydrogen,
      ],
      "86a2fa56": [
        SCIENTIFIC_MATERIAL_IDS.corundum,
        SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
        SCIENTIFIC_MATERIAL_IDS.cuprite,
        SCIENTIFIC_MATERIAL_IDS.tenorite,
        SCIENTIFIC_MATERIAL_IDS.betaGalliumOxide,
        SCIENTIFIC_MATERIAL_IDS.galliumNitride,
        SCIENTIFIC_MATERIAL_IDS.zinc,
        SCIENTIFIC_MATERIAL_IDS.zincOxide,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideSphalerite,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite,
        SCIENTIFIC_MATERIAL_IDS.hydrogen,
      ],
      e14f067b: [
        SCIENTIFIC_MATERIAL_IDS.silicon,
        SCIENTIFIC_MATERIAL_IDS.amorphousSilicon,
        SCIENTIFIC_MATERIAL_IDS.hydrogen,
        SCIENTIFIC_MATERIAL_IDS.troilite,
        SCIENTIFIC_MATERIAL_IDS.mackinawite,
        SCIENTIFIC_MATERIAL_IDS.hematite,
        SCIENTIFIC_MATERIAL_IDS.magnetite,
        SCIENTIFIC_MATERIAL_IDS.alphaNickelSulfide,
        SCIENTIFIC_MATERIAL_IDS.betaNickelSulfide,
      ],
    });

    const carbonDecision = collectionSeedCuration.find(
      ({ collectionId, seedLabel }) =>
        collectionId === "86a2fa56" && seedLabel === "C",
    );
    expect(carbonDecision).toMatchObject({
      state: "ambiguous",
      candidateMaterialIds: [
        SCIENTIFIC_MATERIAL_IDS.diamond,
        SCIENTIFIC_MATERIAL_IDS.graphite,
      ],
    });
    expect(neutralPresetMaterialIds["86a2fa56"]).not.toContain(
      SCIENTIFIC_MATERIAL_IDS.diamond,
    );
  });
});

describe("comparison preset metadata", () => {
  it("defines the five named presets and Custom in display order", () => {
    expect(
      comparisonPresets.map(({ id, label, kind }) => ({ id, label, kind })),
    ).toEqual([
      { id: "bi-mg", label: "Bi × Mg", kind: "cross-collection" },
      {
        id: "12d8ba7d",
        label: "12d8ba7d",
        kind: "within-collection",
      },
      {
        id: "499e563f",
        label: "499e563f",
        kind: "within-collection",
      },
      {
        id: "86a2fa56",
        label: "86a2fa56",
        kind: "within-collection",
      },
      {
        id: "e14f067b",
        label: "e14f067b",
        kind: "within-collection",
      },
      { id: "custom", label: "Custom", kind: "custom" },
    ]);
  });

  it("loads only each collection's resolved canonical materials", () => {
    for (const preset of comparisonPresets.slice(1, 5)) {
      expect(preset.defaultMaterialIds).toEqual(
        neutralPresetMaterialIds[
          preset.id as keyof typeof neutralPresetMaterialIds
        ],
      );
    }
    expect(
      comparisonPresets
        .slice(1, 5)
        .map(({ defaultMaterialIds }) => defaultMaterialIds.length),
    ).toEqual([12, 7, 11, 9]);
    expect(comparisonPresets.at(-1)?.defaultMaterialIds).toEqual([]);
  });
});
