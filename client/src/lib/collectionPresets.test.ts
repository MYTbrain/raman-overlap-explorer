import { describe, expect, it } from "vitest";

import { comparisonPresets, materialCollections } from "./collectionPresets";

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
  it("exports exactly the four neutral collection labels", () => {
    expect(materialCollections.map(({ label }) => label)).toEqual([
      "12d8ba7d",
      "499e563f",
      "86a2fa56",
      "e14f067b",
    ]);

    for (const collection of materialCollections) {
      expect(collection.id).toBe(collection.label);
      expect(collection.label).toMatch(/^[0-9a-f]{8}$/u);
      expect(collection.label).not.toMatch(/[./\\]/u);
    }
  });

  it("preserves every normalized seed label in order", () => {
    expect(
      Object.fromEntries(
        materialCollections.map(({ id, seedLabels }) => [id, seedLabels]),
      ),
    ).toEqual(expectedSeeds);

    expect(
      materialCollections.map(({ seedLabels }) => seedLabels.length),
    ).toEqual([39, 7, 12, 10]);

    for (const { seedLabels } of materialCollections) {
      for (const seedLabel of seedLabels) {
        expect(seedLabel.normalize("NFC")).toBe(seedLabel);
      }
    }
  });

  it("keeps all supplied seeds unresolved without material attachments", () => {
    for (const collection of materialCollections) {
      expect(collection.materialIds).toEqual([]);
      expect(collection.unresolvedSeeds).toEqual(collection.seedLabels);
    }
  });

  it("contains only neutral manifest fields", () => {
    for (const collection of materialCollections) {
      expect(Object.keys(collection).sort()).toEqual([
        "id",
        "label",
        "materialIds",
        "seedLabels",
        "unresolvedSeeds",
      ]);
      expect(JSON.stringify(collection)).not.toMatch(/[./\\]/u);
    }
  });
});

describe("comparison preset metadata", () => {
  it("defines stable IDs, labels, kinds, and collection membership", () => {
    expect(comparisonPresets).toEqual([
      {
        id: "bi-mg",
        label: "Bi × Mg",
        kind: "cross-collection",
        collectionIds: ["bismuth", "magnesium"],
      },
      {
        id: "12d8ba7d",
        label: "12d8ba7d",
        kind: "within-collection",
        collectionIds: ["12d8ba7d"],
      },
      {
        id: "499e563f",
        label: "499e563f",
        kind: "within-collection",
        collectionIds: ["499e563f"],
      },
      {
        id: "86a2fa56",
        label: "86a2fa56",
        kind: "within-collection",
        collectionIds: ["86a2fa56"],
      },
      {
        id: "e14f067b",
        label: "e14f067b",
        kind: "within-collection",
        collectionIds: ["e14f067b"],
      },
      {
        id: "custom",
        label: "Custom",
        kind: "custom",
        collectionIds: [],
      },
    ]);
  });

  it("does not attach extra context metadata", () => {
    for (const preset of comparisonPresets) {
      expect(Object.keys(preset).sort()).toEqual([
        "collectionIds",
        "id",
        "kind",
        "label",
      ]);
    }
  });
});
