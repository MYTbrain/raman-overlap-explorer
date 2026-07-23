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
import {
  THZ_EVIDENCE_VERSION,
  legacyMaterialEvidence,
  thzEvidenceSources,
} from "./thzEvidence";

describe("versioned scientific corpus", () => {
  it("publishes deterministic schema, corpus, and curation metadata", () => {
    expect(SCIENTIFIC_CORPUS_SCHEMA_VERSION).toBe("2.0.0");
    expect(SCIENTIFIC_CORPUS_VERSION).toBe(THZ_EVIDENCE_VERSION);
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
    expect(scientificMaterials.length).toBeGreaterThan(0);
    expect(new Set(scientificMaterials.map(({ id }) => id)).size).toBe(
      scientificMaterials.length,
    );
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

    const literatureCompiledAlnModeIds = new Set([
      `${SCIENTIFIC_MATERIAL_IDS.aluminumNitride}:mode:e2-low`,
      `${SCIENTIFIC_MATERIAL_IDS.aluminumNitride}:mode:e1-to`,
      `${SCIENTIFIC_MATERIAL_IDS.aluminumNitride}:mode:a1-lo`,
      `${SCIENTIFIC_MATERIAL_IDS.aluminumNitride}:mode:e1-lo`,
    ]);

    for (const mode of scientificModes) {
      expect(mode.evidenceType).toBe(
        literatureCompiledAlnModeIds.has(mode.id)
          ? "reference"
          : "experimental",
      );
      expect(mode.uncertaintyCm1).toBeGreaterThan(0);
      expect(mode.sourceId).toBeTruthy();
      expect(sourceById.has(mode.sourceId!)).toBe(true);
    }
  });

  it("separates directly observed AlN film peaks from the source's compiled table", () => {
    const spectrum = scientificSpectra.find(
      ({ materialId }) =>
        materialId === SCIENTIFIC_MATERIAL_IDS.aluminumNitride,
    );
    const evidenceByShift = new Map(
      spectrum?.modes.map(({ shiftCm1, evidenceType }) => [
        shiftCm1,
        evidenceType,
      ]),
    );

    expect(evidenceByShift).toEqual(
      new Map([
        [248.6, "reference"],
        [611, "experimental"],
        [657.4, "experimental"],
        [670.8, "reference"],
        [890, "reference"],
        [912, "reference"],
      ]),
    );
    expect(spectrum?.conditions?.notes).toContain("directly observed");
    expect(spectrum?.conditions?.notes).toContain("literature table");
  });

  it("uses the exact 2023 operando Cu2O citation and specimen scope", () => {
    expect(sourceById.get("src-cuprite-chang-2023")).toMatchObject({
      title:
        "In situ surface/interface generation on Cu2O nanostructures toward enhanced electrocatalytic CO2 reduction to ethylene using operando spectroscopy",
      authors: ["F. Chang", "Y. Liu", "J. Wei", "L. Yang", "Z. Bai"],
      publicationYear: 2023,
      doi: "10.1039/D2QI01977A",
    });
    expect(sourceById.has("src-cuprite-qin-2022")).toBe(false);

    const spectrum = scientificSpectra.find(
      ({ materialId }) => materialId === SCIENTIFIC_MATERIAL_IDS.cuprite,
    );
    expect(spectrum?.sourceIds).toEqual(["src-cuprite-chang-2023"]);
    expect(spectrum?.conditions?.sampleForm).toContain("operando");
    expect(spectrum?.conditions?.notes).toContain(
      "not an unconstrained pristine-bulk Cu2O reference",
    );
  });

  it("uses the measured 2001 center-region synthetic-sapphire spectrum", () => {
    expect(sourceById.get("src-corundum-kadleikova-2001")).toMatchObject({
      title: "Raman spectra of synthetic sapphire",
      authors: ["M. Kadleíková", "J. Breza", "M. Veselý"],
      publicationYear: 2001,
      doi: "10.1016/S0026-2692(01)00087-8",
    });
    expect(sourceById.has("src-corundum-baran-2002")).toBe(false);

    const spectrum = scientificSpectra.find(
      ({ materialId }) => materialId === SCIENTIFIC_MATERIAL_IDS.corundum,
    );
    expect(spectrum?.sourceIds).toEqual(["src-corundum-kadleikova-2001"]);
    expect(spectrum?.modes.map(({ shiftCm1 }) => shiftCm1)).toEqual([
      376, 414, 428, 440, 573, 642, 748,
    ]);
    expect(spectrum?.conditions).toMatchObject({
      excitationWavelengthNm: 632.8,
      temperatureK: 293,
      orientation: "(0001)-oriented single crystal",
    });
    expect(spectrum?.conditions?.sampleForm).toContain(
      "after two years at liquid-nitrogen temperature",
    );
    expect(spectrum?.conditions?.notes).toContain(
      "off-center 724.6 cm-1 point-defect band",
    );
    expect(spectrum?.conditions?.notes).toContain(
      "instrument resolution better than 1.3 cm-1",
    );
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
    expect(scientificModes).toHaveLength(
      scientificSpectra.reduce(
        (count, spectrum) => count + spectrum.modes.length,
        0,
      ),
    );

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
    expect(scientificSources.length).toBeGreaterThan(0);
    expect(new Set(scientificSources.map(({ id }) => id)).size).toBe(
      scientificSources.length,
    );

    for (const source of scientificSources) {
      expect(source.permanentUrl).toMatch(/^https:\/\//u);
      expect(source.retrievedAt).toBe("2026-07-22");
      expect(source.curationDate).toBe("2026-07-22");
      expect(source.corpusVersion).toBeTruthy();
      expect(source.license).toBeTruthy();
      expect(source.redistributionNotes).toBeTruthy();
    }

    const scientificSourceIds = new Set(scientificSources.map(({ id }) => id));
    for (const source of thzEvidenceSources) {
      expect(scientificSourceIds.has(source.id)).toBe(true);
    }
  });
});

describe("operational catalog and provenance", () => {
  it("combines the preserved baseline with the source-backed seed corpus", () => {
    expect(CATALOG_SCHEMA_VERSION).toBe(SCIENTIFIC_CORPUS_SCHEMA_VERSION);
    expect(CATALOG_CORPUS_VERSION).toBe(SCIENTIFIC_CORPUS_VERSION);
    expect(CATALOG_CURATION_DATE).toBe(SCIENTIFIC_CORPUS_CURATION_DATE);
    expect(materialCatalog).toHaveLength(
      scientificMaterials.length + legacyMaterialEvidence.length,
    );
    expect(ramanSpectrumCatalog).toHaveLength(materialCatalog.length);
    expect(ramanModeCatalog).toHaveLength(
      ramanSpectrumCatalog.reduce(
        (count, spectrum) => count + spectrum.modes.length,
        0,
      ),
    );
    expect(materialById.size).toBe(materialCatalog.length);
    expect(spectrumByMaterialId.size).toBe(ramanSpectrumCatalog.length);
    expect(evidenceSourceCatalog).toBe(scientificSources);
  });

  it("makes every neutral preset operational with its curated phase family", () => {
    const neutralPresets = comparisonPresetCatalog.slice(1, 5);
    expect(neutralPresets.length).toBeGreaterThan(0);
    for (const preset of neutralPresets) {
      expect(preset.defaultMaterialIds?.length).toBeGreaterThan(0);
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

  it("makes all 15 preserved Bi/Mg spectra source-backed without an archival gap", () => {
    const sourceBacked = materialProvenanceCatalog.filter(
      ({ status }) => status === "source-backed",
    );
    const legacyGap = materialProvenanceCatalog.filter(
      ({ status }) => status === "legacy-gap",
    );
    expect(sourceBacked).toHaveLength(materialCatalog.length);
    expect(legacyGap).toEqual([]);

    for (const evidence of legacyMaterialEvidence) {
      const provenance = materialProvenanceById.get(evidence.materialId);
      expect(provenance?.status).toBe("source-backed");
      expect(provenance?.identitySourceIds.length).toBeGreaterThan(0);
      expect(provenance?.phaseSourceIds.length).toBeGreaterThan(0);
      expect(provenance?.spectrumSourceIds).toContain(evidence.modeSourceId);
    }
  });

  it("records the ambient MgWO4 phase correction without merging the tetragonal product", () => {
    const issue = curationIssueCatalog.find(
      ({ id }) => id === "issue-mgwo4-phase-discrepancy",
    );
    expect(issue).toMatchObject({
      category: "phase-discrepancy",
      state: "documented",
      severity: "information",
      materialIds: ["mg-mgwo4"],
    });
    expect(issue?.detail).toContain("monoclinic P2/c wolframite");
    expect(issue?.detail).toContain("tetragonal product");
    expect(issue?.detail).toContain("separate phase record");
    expect(issue?.sourceIds).toEqual([
      "src-mgwo4-raman",
      "src-mgwo4-phase-2026",
    ]);
  });

  it("exposes stable maps for sources, collections, and spectra", () => {
    expect(sourceById.size).toBe(evidenceSourceCatalog.length);
    expect(materialCollectionCatalog.map(({ id }) => id)).toEqual(
      expect.arrayContaining([
        "bismuth",
        "magnesium",
        "12d8ba7d",
        "499e563f",
        "86a2fa56",
        "e14f067b",
      ]),
    );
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
