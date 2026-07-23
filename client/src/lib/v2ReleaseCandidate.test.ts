import { describe, expect, it } from "vitest";
import {
  clusterSharedBands,
  computeWithinSelectionMatches,
  generateUniqueMaterialPairs,
} from "./comparisonEngine";
import {
  addSelectedMaterial,
  createComparisonSession,
  getSelectionState,
  loadComparisonPreset,
} from "./comparisonSession";
import {
  CATALOG_CORPUS_VERSION,
  CATALOG_SCHEMA_VERSION,
  comparisonPresetCatalog,
  getPresetMaterialIds,
  materialCatalog,
  materialCollectionCatalog,
  materialProvenanceById,
  ramanModeCatalog,
  spectrumByMaterialId,
} from "./materialCatalog";
import { SCIENTIFIC_MATERIAL_IDS } from "./scientificCorpus";

const catalog = {
  presets: comparisonPresetCatalog,
  collections: materialCollectionCatalog,
  materials: materialCatalog,
  defaultPresetId: "bi-mg",
};

describe("v2 release-candidate integration", () => {
  it("publishes exactly the required preset selector contract", () => {
    expect(comparisonPresetCatalog.map(({ label }) => label)).toEqual([
      "Bi × Mg",
      "12d8ba7d",
      "499e563f",
      "86a2fa56",
      "e14f067b",
      "Custom",
    ]);
    expect(createComparisonSession(catalog).presetId).toBe("bi-mg");
  });

  it.each(["12d8ba7d", "499e563f", "86a2fa56", "e14f067b"])(
    "loads %s with at least two source-backed material phases",
    (presetId) => {
      const materialIds = getPresetMaterialIds(presetId);
      const session = loadComparisonPreset(
        createComparisonSession(catalog),
        presetId,
        catalog,
      );

      expect(materialIds.length).toBeGreaterThanOrEqual(2);
      expect(session.selectedMaterialIds).toEqual(materialIds);
      for (const materialId of materialIds) {
        expect(materialProvenanceById.get(materialId)?.status).toBe(
          "source-backed",
        );
        expect(
          spectrumByMaterialId.get(materialId)?.sourceIds.length,
        ).toBeGreaterThan(0);
      }
    },
  );

  it("supports arbitrary larger selections without duplicate IDs or stored subsets", () => {
    let session = loadComparisonPreset(
      createComparisonSession(catalog),
      "custom",
      catalog,
    );
    const chosenIds = materialCatalog.slice(0, 6).map(({ id }) => id);
    for (const materialId of [...chosenIds, chosenIds[0]]) {
      session = addSelectedMaterial(session, materialId);
    }

    expect(session.selectedMaterialIds).toEqual(chosenIds);
    expect(getSelectionState(session.selectedMaterialIds)).toMatchObject({
      kind: "many",
      count: 6,
      uniquePairCount: 15,
    });
    expect(
      generateUniqueMaterialPairs(session.selectedMaterialIds),
    ).toHaveLength(15);
  });

  it("keeps shared-band participation unique and threshold-driven", () => {
    const selectedIds = materialCatalog.slice(0, 5).map(({ id }) => id);
    const bandsAtTwo = clusterSharedBands(selectedIds, ramanModeCatalog, 15, 2);
    const bandsAtThree = clusterSharedBands(
      selectedIds,
      ramanModeCatalog,
      15,
      3,
    );

    expect(bandsAtThree.length).toBeLessThanOrEqual(bandsAtTwo.length);
    for (const band of bandsAtTwo) {
      expect(new Set(band.participatingMaterialIds).size).toBe(
        band.participantCount,
      );
      expect(
        new Set(band.representatives.map(({ materialId }) => materialId)).size,
      ).toBe(band.representatives.length);
    }
  });

  it("keeps zero-result comparisons empty and exposes versioned schemas", () => {
    const selectedIds = [
      SCIENTIFIC_MATERIAL_IDS.zinc,
      SCIENTIFIC_MATERIAL_IDS.hydrogen,
    ];
    const matches = computeWithinSelectionMatches(
      selectedIds,
      ramanModeCatalog,
      0,
    );

    expect(matches).toEqual([]);
    expect(CATALOG_SCHEMA_VERSION).toMatch(/^2\./);
    expect(CATALOG_CORPUS_VERSION.length).toBeGreaterThan(0);
  });
});
