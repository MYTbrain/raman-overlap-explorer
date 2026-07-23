import { describe, expect, it } from "vitest";

import {
  CATALOG_CORPUS_VERSION,
  CATALOG_CURATION_DATE,
  CATALOG_SCHEMA_VERSION,
  comparisonPresetCatalog,
  curationIssueCatalog,
  evidenceSourceCatalog,
  materialCatalog,
  materialCollectionCatalog,
  materialProvenanceCatalog,
  materialProvenanceById,
  materialById,
  ramanModeCatalog,
  ramanSpectrumCatalog,
  sourceById,
  spectrumByMaterialId,
} from "./materialCatalog";
import {
  SCIENTIFIC_CORPUS_CURATION_DATE,
  SCIENTIFIC_CORPUS_SCHEMA_VERSION,
  SCIENTIFIC_CORPUS_VERSION,
  SCIENTIFIC_MATERIAL_IDS,
  scientificCorpusManifest,
  scientificMaterialRecords,
  scientificMaterials,
  scientificModes,
  scientificSources,
  scientificSpectra,
} from "./scientificCorpus";

describe("versioned scientific corpus", () => {
  it("publishes deterministic schema, corpus, and curation metadata", () => {
    expect(SCIENTIFIC_CORPUS_SCHEMA_VERSION).toBe("2.0.0");
    expect(SCIENTIFIC_CORPUS_VERSION).toBe("2026-07-22.seed2");
    expect(SCIENTIFIC_CORPUS_CURATION_DATE).toBe("2026-07-22");
    expect(scientificCorpusManifest).toMatchObject({
      schemaVersion: SCIENTIFIC_CORPUS_SCHEMA_VERSION,
      corpusVersion: SCIENTIFIC_CORPUS_VERSION,
      curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
    });
    expect(scientificCorpusManifest.materialIds).toEqual(
      scientificMaterials.map(({ id }) => id),
    );
    expect(scientificCorpusManifest.spectrumIds).toEqual(
      scientificSpectra.map(({ id }) => id),
    );
    expect(scientificCorpusManifest.sourceIds).toEqual(
      scientificSources.map(({ id }) => id),
    );
  });

  it("contains one canonical phase-specific record per curated material", () => {
    expect(scientificMaterials).toHaveLength(27);
    expect(new Set(scientificMaterials.map(({ id }) => id)).size).toBe(27);
    expect(scientificMaterialRecords.map(({ material }) => material)).toEqual(
      scientificMaterials,
    );

    for (const record of scientificMaterialRecords) {
      expect(record.material.phase).toBeTruthy();
      expect(record.material.aliases.length).toBeGreaterThan(0);
      expect(record.material.elements.length).toBeGreaterThan(0);
      expect(record.identitySourceIds.length).toBeGreaterThan(0);
      expect(record.phaseSourceIds.length).toBeGreaterThan(0);
      expect(record.curatedAt).toBe("2026-07-22");
      expect(record.corpusVersion).toBe(SCIENTIFIC_CORPUS_VERSION);
      expect(scientificSpectra.some(({ id }) => id === record.spectrumId)).toBe(
        true,
      );
    }
  });

  it("retains exact measured shifts and explicit uncertainties", () => {
    const shifts = Object.fromEntries(
      scientificModes.map((mode) => [mode.id, mode.shiftCm1]),
    );

    expect(shifts[`${SCIENTIFIC_MATERIAL_IDS.silicon}:mode:520.2`]).toBe(520.2);
    expect(shifts[`${SCIENTIFIC_MATERIAL_IDS.quartz}:mode:464`]).toBe(464);
    expect(shifts[`${SCIENTIFIC_MATERIAL_IDS.zinc}:mode:e2g-300k`]).toBe(71);
    expect(shifts[`${SCIENTIFIC_MATERIAL_IDS.hydrogen}:mode:q1-1-0`]).toBe(
      4155.25379,
    );
    expect(shifts[`${SCIENTIFIC_MATERIAL_IDS.diamond}:mode:1332`]).toBe(1332);

    for (const mode of scientificModes) {
      expect(mode.evidenceType).toBe("experimental");
      expect(mode.uncertaintyCm1).toBeGreaterThan(0);
      expect(mode.sourceId).toBeTruthy();
      expect(sourceById.has(mode.sourceId!)).toBe(true);
    }
  });

  it("keeps the hydrogen Q(1) transition label out of the symmetry field", () => {
    const spectrum = scientificSpectra.find(
      ({ materialId }) => materialId === SCIENTIFIC_MATERIAL_IDS.hydrogen,
    );
    const transition = spectrum?.modes.find(({ id }) => id.endsWith(":q1-1-0"));

    expect(spectrum?.label).toContain("Q(1)");
    expect(transition?.assignment).toContain("Q(1)");
    expect(transition?.symmetry).toBeUndefined();
  });

  it("keeps polymorph and structural-state records distinct", () => {
    const requiredFamilies = [
      [
        SCIENTIFIC_MATERIAL_IDS.silicon,
        SCIENTIFIC_MATERIAL_IDS.amorphousSilicon,
      ],
      [
        SCIENTIFIC_MATERIAL_IDS.quartz,
        SCIENTIFIC_MATERIAL_IDS.cristobalite,
        SCIENTIFIC_MATERIAL_IDS.coesite,
        SCIENTIFIC_MATERIAL_IDS.stishovite,
      ],
      [
        SCIENTIFIC_MATERIAL_IDS.zincSulfideSphalerite,
        SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite,
      ],
      [SCIENTIFIC_MATERIAL_IDS.troilite, SCIENTIFIC_MATERIAL_IDS.mackinawite],
      [
        SCIENTIFIC_MATERIAL_IDS.alphaNickelSulfide,
        SCIENTIFIC_MATERIAL_IDS.betaNickelSulfide,
      ],
    ];

    for (const family of requiredFamilies) {
      expect(new Set(family).size).toBe(family.length);
      for (const materialId of family) {
        expect(scientificMaterials.some(({ id }) => id === materialId)).toBe(
          true,
        );
        expect(
          scientificSpectra.find(({ materialId: id }) => id === materialId)
            ?.modes.length,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("links spectra and modes to known evidence records", () => {
    expect(scientificSpectra).toHaveLength(scientificMaterials.length);
    expect(scientificModes).toHaveLength(87);

    for (const spectrum of scientificSpectra) {
      expect(spectrum.evidenceType).toBe("experimental");
      expect(spectrum.modes.length).toBeGreaterThan(0);
      expect(spectrum.sourceIds.length).toBeGreaterThan(0);
      for (const sourceId of spectrum.sourceIds) {
        expect(sourceById.has(sourceId)).toBe(true);
      }
      for (const mode of spectrum.modes) {
        expect(mode.materialId).toBe(spectrum.materialId);
      }
    }
  });

  it("provides durable source metadata and conservative redistribution notes", () => {
    expect(scientificSources).toHaveLength(30);
    expect(new Set(scientificSources.map(({ id }) => id)).size).toBe(
      scientificSources.length,
    );

    for (const source of scientificSources) {
      expect(source.permanentUrl).toMatch(/^https:\/\//u);
      expect(source.retrievedAt).toBe("2026-07-22");
      expect(source.curationDate).toBe("2026-07-22");
      expect(source.corpusVersion).toBe(SCIENTIFIC_CORPUS_VERSION);
      expect(source.license).toBeTruthy();
      expect(source.redistributionNotes).toBeTruthy();
    }
  });
});

describe("operational catalog and provenance", () => {
  it("combines the preserved baseline with the source-backed seed corpus", () => {
    expect(CATALOG_SCHEMA_VERSION).toBe(SCIENTIFIC_CORPUS_SCHEMA_VERSION);
    expect(CATALOG_CORPUS_VERSION).toBe(SCIENTIFIC_CORPUS_VERSION);
    expect(CATALOG_CURATION_DATE).toBe(SCIENTIFIC_CORPUS_CURATION_DATE);
    expect(materialCatalog).toHaveLength(42);
    expect(ramanSpectrumCatalog).toHaveLength(42);
    expect(ramanModeCatalog).toHaveLength(169);
    expect(materialById.size).toBe(materialCatalog.length);
    expect(spectrumByMaterialId.size).toBe(ramanSpectrumCatalog.length);
    expect(evidenceSourceCatalog).toBe(scientificSources);
  });

  it("makes every neutral preset operational with its curated phase family", () => {
    const neutralPresets = comparisonPresetCatalog.slice(1, 5);
    expect(
      neutralPresets.map(({ defaultMaterialIds }) => defaultMaterialIds.length),
    ).toEqual([12, 7, 11, 9]);
    for (const preset of neutralPresets) {
      for (const materialId of preset.defaultMaterialIds ?? []) {
        expect(materialById.has(materialId)).toBe(true);
        expect(
          spectrumByMaterialId.get(materialId)?.modes.length,
        ).toBeGreaterThan(0);
        expect(materialProvenanceById.get(materialId)?.status).toBe(
          "source-backed",
        );
      }
    }
  });

  it("marks legacy provenance gaps without claiming external sources", () => {
    const sourceBacked = materialProvenanceCatalog.filter(
      ({ status }) => status === "source-backed",
    );
    const legacyGap = materialProvenanceCatalog.filter(
      ({ status }) => status === "legacy-gap",
    );
    expect(sourceBacked).toHaveLength(27);
    expect(legacyGap).toHaveLength(15);
    for (const record of legacyGap) {
      expect(record.identitySourceIds).toEqual([]);
      expect(record.phaseSourceIds).toEqual([]);
      expect(record.spectrumSourceIds).toEqual([]);
      expect(record.issueIds).toContain("issue-legacy-raman-provenance");
    }
  });

  it("keeps the MgWO4 discrepancy visible and unchanged", () => {
    const issue = curationIssueCatalog.find(
      ({ id }) => id === "issue-mgwo4-phase-discrepancy",
    );
    expect(issue).toMatchObject({
      category: "phase-discrepancy",
      state: "open",
      materialIds: ["mg-mgwo4"],
    });
    expect(issue?.detail).toContain("monoclinic P2/c wolframite");
    expect(issue?.detail).toContain("tetragonal scheelite");
    expect(issue?.sourceIds).toEqual([
      "src-legacy-bi-mg-raman",
      "src-legacy-electrodynamic-cards",
    ]);
  });

  it("exposes stable maps for sources, collections, and spectra", () => {
    expect(sourceById.size).toBe(evidenceSourceCatalog.length);
    expect(materialCollectionCatalog.map(({ id }) => id)).toEqual([
      "bismuth",
      "magnesium",
      "12d8ba7d",
      "499e563f",
      "86a2fa56",
      "e14f067b",
    ]);
    expect(
      JSON.parse(
        JSON.stringify({
          materials: materialCatalog,
          spectra: ramanSpectrumCatalog,
          sources: evidenceSourceCatalog,
          issues: curationIssueCatalog,
        }),
      ),
    ).toBeTruthy();
  });
});
