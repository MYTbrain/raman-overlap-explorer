import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { biMgMaterialById, biMgSpectra } from "./biMgPreset";
import { propertyDefinitionById } from "./electrodynamicProperties";
import { materialCatalog } from "./materialCatalog";
import {
  THZ_EVIDENCE_CURATION_DATE,
  THZ_EVIDENCE_VERSION,
  curatedElectrodynamicProperties,
  legacyMaterialEvidence,
  legacyMaterialEvidenceById,
  thzEvidenceSources,
} from "./thzEvidence";
import {
  materialThzEvidenceReviewById,
  materialThzEvidenceReviews,
} from "./thzReview";

const sourceById = new Map(
  thzEvidenceSources.map((source) => [source.id, source]),
);

const magneticMaterialIds = {
  hematite: "mat-hematite-alpha",
  magnetite: "mat-magnetite-cubic",
  pyrolusite: "mat-pyrolusite-beta-mno2",
  hausmannite: "mat-hausmannite-mn3o4",
  troilite: "mat-iron-sulfide-troilite",
  mackinawite: "mat-iron-sulfide-mackinawite",
  alphaNickelSulfide: "mat-nickel-sulfide-alpha",
  betaNickelSulfide: "mat-nickel-sulfide-beta",
} as const;

function expectResolvedSourceIds(sourceIds: readonly string[]): void {
  expect(sourceIds.length).toBeGreaterThan(0);
  for (const sourceId of sourceIds) {
    expect(
      sourceById.has(sourceId),
      `missing evidence source ${sourceId}`,
    ).toBe(true);
  }
}

describe("THz evidence sources", () => {
  it("publishes unique, durable source records with deterministic curation metadata", () => {
    expect(thzEvidenceSources.length).toBeGreaterThan(0);
    expect(new Set(thzEvidenceSources.map(({ id }) => id)).size).toBe(
      thzEvidenceSources.length,
    );

    for (const source of thzEvidenceSources) {
      expect(source.id).toMatch(/^src-/u);
      expect(source.title.trim().length).toBeGreaterThan(0);
      expect(source.kind).toBe("publication");
      expect(source.permanentUrl).toMatch(/^https:\/\//u);
      expect(source.retrievedAt).toBe(THZ_EVIDENCE_CURATION_DATE);
      expect(source.curationDate).toBe(THZ_EVIDENCE_CURATION_DATE);
      expect(source.corpusVersion).toBe(THZ_EVIDENCE_VERSION);
      expect(source.license).toBeTruthy();
      expect(source.redistributionNotes).toBeTruthy();

      if (source.doi) {
        expect(source.permanentUrl?.toLocaleLowerCase("en-US")).toBe(
          `https://doi.org/${source.doi}`.toLocaleLowerCase("en-US"),
        );
      }
    }

    expect(sourceById.get("src-pyrolusite-spin-lattice")).toMatchObject({
      publicationYear: 2008,
      doi: "10.1002/jrs.2017",
    });
  });

  it("provides citation-grade authors and exact titles for every active-property source", () => {
    const activeSourceIds = new Set(
      curatedElectrodynamicProperties
        .map(({ sourceId }) => sourceId)
        .filter((sourceId): sourceId is string => Boolean(sourceId)),
    );

    for (const sourceId of activeSourceIds) {
      const source = sourceById.get(sourceId);
      expect(source, `missing active source ${sourceId}`).toBeDefined();
      expect(
        source?.authors?.length,
        `missing citation authors for ${sourceId}`,
      ).toBeGreaterThan(0);
      expect(source?.authors?.some((author) => /et al\./iu.test(author))).toBe(
        false,
      );
    }

    expect(sourceById.get("src-bivo4-thz")?.title).toBe(
      "Ultrafast carrier dynamics in BiVO4 thin film photoanode material: interplay between free carriers, trapped carriers and low-frequency lattice vibrations",
    );
    expect(sourceById.get("src-epsomite-thz")?.title).toBe(
      "In Situ Observation of the Structure of Crystallizing Magnesium Sulfate Heptahydrate Solutions with Terahertz Transmission Spectroscopy",
    );
    expect(sourceById.get("src-thz-zns")).toMatchObject({
      authors: ["L. Thamizhmani", "A. K. Azad", "J. Dai", "W. Zhang"],
      title:
        "Far-infrared optical and dielectric response of ZnS measured by terahertz time-domain spectroscopy",
    });
  });
});

describe("legacy Bi/Mg Raman evidence", () => {
  it("resolves identity, phase, spectrum, and mode sources for all 15 spectra", () => {
    expect(biMgSpectra).toHaveLength(15);
    expect(legacyMaterialEvidence).toHaveLength(biMgSpectra.length);
    expect(
      new Set(legacyMaterialEvidence.map(({ materialId }) => materialId)).size,
    ).toBe(legacyMaterialEvidence.length);

    for (const spectrum of biMgSpectra) {
      const evidence = legacyMaterialEvidenceById.get(spectrum.materialId);
      expect(
        evidence,
        `missing legacy evidence for ${spectrum.materialId}`,
      ).toBeDefined();
      if (!evidence) continue;

      expectResolvedSourceIds(evidence.identitySourceIds);
      expectResolvedSourceIds(evidence.phaseSourceIds);
      expectResolvedSourceIds(evidence.ramanSourceIds);
      expect(sourceById.has(evidence.modeSourceId)).toBe(true);
      expect(evidence.ramanSourceIds).toContain(evidence.modeSourceId);
      expect(spectrum.sourceIds).toContain(evidence.modeSourceId);
      expect(spectrum.label).toBe(evidence.spectrumLabel);
      expect(spectrum.evidenceType).toBe(evidence.evidenceType);

      for (const mode of spectrum.modes) {
        expect(mode.sourceId).toBe(evidence.modeSourceId);
        expect(sourceById.has(mode.sourceId!)).toBe(true);
      }
    }
  });

  it("keeps ambient MgWO4 as the complete 18-mode monoclinic P2/c spectrum", () => {
    const material = biMgMaterialById.get("mg-mgwo4");
    const spectrum = biMgSpectra.find(
      ({ materialId }) => materialId === "mg-mgwo4",
    );
    const evidence = legacyMaterialEvidenceById.get("mg-mgwo4");

    expect(material?.phase).toContain("Monoclinic (P2/c)");
    expect(material?.phase.toLocaleLowerCase("en-US")).not.toContain(
      "tetragonal",
    );
    expect(spectrum?.modes.map(({ shiftCm1 }) => shiftCm1)).toEqual([
      97.4, 155.9, 185.1, 215, 266.7, 277.1, 294.1, 313.9, 351.9, 384.8, 405.2,
      420.4, 518.1, 551.6, 683.9, 713.2, 808.5, 916.8,
    ]);
    expect(spectrum?.conditions).toMatchObject({
      temperatureK: 293,
      sampleForm: "flux-grown single crystal",
    });
    expect(evidence?.modeSourceId).toBe("src-mgwo4-raman");
    expect(evidence?.phaseSourceIds).toEqual(
      expect.arrayContaining(["src-mgwo4-raman", "src-mgwo4-phase-2026"]),
    );
  });

  it("represents ideal bulk rock-salt MgO as intentionally first-order inactive", () => {
    const material = biMgMaterialById.get("mg-mgo");
    const spectrum = biMgSpectra.find(
      ({ materialId }) => materialId === "mg-mgo",
    );
    const evidence = legacyMaterialEvidenceById.get("mg-mgo");

    expect(material?.phase).toContain("Fm-3m");
    expect(spectrum?.modes).toEqual([]);
    expect(spectrum?.label.toLocaleLowerCase("en-US")).toContain(
      "first-order raman inactive",
    );
    expect(spectrum?.conditions?.sampleForm).toContain("ideal bulk");
    expect(evidence?.modeSourceId).toBe("src-mgo-raman-surface");
    expectResolvedSourceIds(evidence?.phaseSourceIds ?? []);
  });
});

describe("active electrodynamic evidence", () => {
  it("locks the complete normalized active-property corpus", () => {
    const normalizedProperties = [...curatedElectrodynamicProperties]
      .sort((propertyA, propertyB) =>
        propertyA.id < propertyB.id ? -1 : propertyA.id > propertyB.id ? 1 : 0,
      )
      .map((property) => ({
        id: property.id,
        materialId: property.materialId,
        propertyType: property.propertyType,
        numericValue: property.numericValue ?? null,
        minimumValue: property.minimumValue ?? null,
        maximumValue: property.maximumValue ?? null,
        textValue: property.textValue ?? null,
        booleanValue: property.booleanValue ?? null,
        categoricalValue: property.categoricalValue ?? null,
        unit: property.unit ?? null,
        temperatureK: property.temperatureK ?? null,
        measurementFrequencyHz: property.measurementFrequencyHz ?? null,
        crystalDirection: property.crystalDirection ?? null,
        evidenceType: property.evidenceType,
        sourceId: property.sourceId ?? null,
        significance: property.significance,
        provenanceStatus: property.provenanceStatus,
        mechanism: property.mechanism ?? null,
        measurementBasis: property.measurementBasis ?? null,
        thzApplicability: property.thzApplicability ?? null,
        method: property.method ?? null,
        frequencyRangeTHz: property.frequencyRangeTHz
          ? [...property.frequencyRangeTHz]
          : null,
        temperatureRangeK: property.temperatureRangeK
          ? [...property.temperatureRangeK]
          : null,
        sampleForm: property.sampleForm ?? null,
        conditionsNote: property.conditionsNote ?? null,
        legacyLabel: property.legacyLabel ?? null,
        legacyValueText: property.legacyValueText ?? null,
        legacyContext: property.legacyContext ?? null,
        modeRangeCm1: property.modeRangeCm1 ? [...property.modeRangeCm1] : null,
        severity: property.severity ?? null,
      }));

    expect(normalizedProperties).toHaveLength(78);
    const fingerprint = createHash("sha256")
      .update(JSON.stringify(normalizedProperties))
      .digest("hex");

    expect(fingerprint).toBe(
      "127e26b2da34f9b0055c7ab0d690ae37f7a3746518f5f731b48914475662a552",
    );
  });

  it("requires a resolved source, method, basis, and mechanism for every active record", () => {
    expect(curatedElectrodynamicProperties.length).toBeGreaterThan(0);
    expect(
      new Set(curatedElectrodynamicProperties.map(({ id }) => id)).size,
    ).toBe(curatedElectrodynamicProperties.length);

    for (const property of curatedElectrodynamicProperties) {
      expect(property.id).toContain(`${property.materialId}:curated:`);
      expect(property.provenanceStatus).toBe("sourced");
      expect(property.sourceId).toBeTruthy();
      expect(sourceById.has(property.sourceId!)).toBe(true);
      expect(property.method?.trim().length).toBeGreaterThan(0);
      expect(property.measurementBasis).toBeTruthy();
      expect(property.mechanism).toBeTruthy();
      expect(property.thzApplicability).toBeTruthy();
      expect(property.significance.trim().length).toBeGreaterThan(0);
      expect(propertyDefinitionById.has(property.propertyType)).toBe(true);

      const hasValue =
        property.numericValue !== undefined ||
        property.minimumValue !== undefined ||
        property.maximumValue !== undefined ||
        property.booleanValue !== undefined ||
        property.categoricalValue !== undefined ||
        property.textValue !== undefined;
      expect(hasValue, `property ${property.id} has no value`).toBe(true);

      if (property.frequencyRangeTHz) {
        expect(property.frequencyRangeTHz[0]).toBeGreaterThanOrEqual(0);
        expect(property.frequencyRangeTHz[1]).toBeGreaterThanOrEqual(
          property.frequencyRangeTHz[0],
        );
      }
      if (property.temperatureRangeK) {
        expect(property.temperatureRangeK[0]).toBeGreaterThanOrEqual(0);
        expect(property.temperatureRangeK[1]).toBeGreaterThanOrEqual(
          property.temperatureRangeK[0],
        );
      }
      if (property.measurementBasis === "first-principles") {
        expect(property.evidenceType).toBe("computed");
      }
    }
  });

  it("contains the two directly measured THz anchors", () => {
    expect(
      curatedElectrodynamicProperties.some(
        ({ materialId, propertyType }) =>
          materialId === magneticMaterialIds.hematite &&
          propertyType === "magnetic-resonance",
      ),
    ).toBe(true);
    expect(
      curatedElectrodynamicProperties.some(
        ({ materialId, propertyType }) =>
          materialId === magneticMaterialIds.magnetite &&
          propertyType === "terahertz-conductivity",
      ),
    ).toBe(true);
  });

  it("keeps the mixed-phase ZnS measurement specimen-scoped to sphalerite", () => {
    const sphaleriteProperties = curatedElectrodynamicProperties.filter(
      ({ materialId }) => materialId === "mat-zinc-sulfide-sphalerite",
    );

    expect(sphaleriteProperties).toHaveLength(3);
    expect(
      new Set(sphaleriteProperties.map(({ propertyType }) => propertyType)),
    ).toEqual(
      new Set([
        "terahertz-permittivity",
        "terahertz-dielectric-loss",
        "far-infrared-active-phonon",
      ]),
    );
    for (const property of sphaleriteProperties) {
      expect(property.sourceId).toBe("src-thz-zns");
      expect(property.thzApplicability).toBe("direct-thz");
      expect(property.frequencyRangeTHz).toEqual([0.3, 3.5]);
      expect(property.sampleForm).toContain("96–98% zincblende");
      expect(property.conditionsNote).toMatch(/wurtzite/iu);
    }

    expect(
      curatedElectrodynamicProperties.filter(
        ({ materialId }) => materialId === "mat-zinc-sulfide-wurtzite",
      ),
    ).toEqual([]);
  });

  it("models documented direct-THz gaps by absence, never invented negative records", () => {
    const directThzPropertyTypes = new Set([
      "terahertz-permittivity",
      "terahertz-dielectric-loss",
      "terahertz-conductivity",
      "magnetic-resonance",
      "magnon",
      "electromagnon",
    ]);
    const documentedGapMaterialIds = [
      magneticMaterialIds.pyrolusite,
      magneticMaterialIds.hausmannite,
      magneticMaterialIds.troilite,
      magneticMaterialIds.mackinawite,
      magneticMaterialIds.alphaNickelSulfide,
      magneticMaterialIds.betaNickelSulfide,
    ];

    for (const materialId of documentedGapMaterialIds) {
      const materialProperties = curatedElectrodynamicProperties.filter(
        (property) => property.materialId === materialId,
      );
      expect(
        materialProperties.length,
        `expected non-THz evidence for ${materialId}`,
      ).toBeGreaterThan(0);
      expect(
        materialProperties.filter(({ propertyType }) =>
          directThzPropertyTypes.has(propertyType),
        ),
      ).toEqual([]);
    }

    expect(
      curatedElectrodynamicProperties.some(
        ({ materialId, propertyType }) =>
          materialId === magneticMaterialIds.hematite &&
          propertyType === "electromagnon",
      ),
    ).toBe(false);
    expect(
      curatedElectrodynamicProperties.filter(
        ({ materialId, propertyType }) =>
          materialId === magneticMaterialIds.magnetite &&
          ["magnetic-resonance", "magnon", "electromagnon"].includes(
            propertyType,
          ),
      ),
    ).toEqual([]);
  });
});

describe("material-level THz review coverage", () => {
  it("reviews all 42 unique material phases on the corpus curation date", () => {
    expect(materialThzEvidenceReviews).toHaveLength(42);
    expect(materialThzEvidenceReviews).toHaveLength(materialCatalog.length);
    expect(
      new Set(materialThzEvidenceReviews.map(({ materialId }) => materialId)),
    ).toEqual(new Set(materialCatalog.map(({ id }) => id)));
    expect(materialThzEvidenceReviewById.size).toBe(
      materialThzEvidenceReviews.length,
    );

    for (const review of materialThzEvidenceReviews) {
      expect(review.reviewedAt).toBe(THZ_EVIDENCE_CURATION_DATE);
      expect(review.summary.trim().length).toBeGreaterThan(0);
      expect(new Set(review.propertyRecordIds).size).toBe(
        review.propertyRecordIds.length,
      );
      expect(new Set(review.sourceIds).size).toBe(review.sourceIds.length);
    }
  });

  it("resolves every review link and backs direct/far-infrared statuses with active records", () => {
    const propertyById = new Map(
      curatedElectrodynamicProperties.map((property) => [
        property.id,
        property,
      ]),
    );

    for (const review of materialThzEvidenceReviews) {
      const properties = review.propertyRecordIds.map((propertyId) => {
        const property = propertyById.get(propertyId);
        expect(
          property,
          `missing reviewed property ${propertyId}`,
        ).toBeDefined();
        expect(property?.materialId).toBe(review.materialId);
        return property!;
      });
      const propertySourceIds = new Set(
        properties
          .map(({ sourceId }) => sourceId)
          .filter((sourceId): sourceId is string => Boolean(sourceId)),
      );
      for (const sourceId of propertySourceIds) {
        expect(review.sourceIds).toContain(sourceId);
      }
      for (const sourceId of review.sourceIds) {
        expect(
          sourceById.has(sourceId),
          `missing review source ${sourceId}`,
        ).toBe(true);
      }

      if (review.status === "direct-thz") {
        expect(
          properties.some(
            ({ thzApplicability }) => thzApplicability === "direct-thz",
          ),
        ).toBe(true);
      }
      if (review.status === "far-infrared") {
        expect(
          properties.some(
            ({ thzApplicability }) => thzApplicability === "far-infrared",
          ),
        ).toBe(true);
        expect(
          properties.some(
            ({ thzApplicability }) => thzApplicability === "direct-thz",
          ),
        ).toBe(false);
      }
    }
  });

  it("keeps the six explicitly reviewed phase gaps fail-closed", () => {
    const explicitGapMaterialIds = [
      "bi-beta-bi2o3",
      "bi-gamma-bi2o3",
      "bi-bi2s3",
      "mg-mgwo4",
      "mat-zinc-hcp",
      "mat-zinc-sulfide-wurtzite",
    ];

    for (const materialId of explicitGapMaterialIds) {
      expect(materialThzEvidenceReviewById.get(materialId)).toMatchObject({
        status: "reviewed-gap",
        propertyRecordIds: [],
      });
    }

    expect(
      materialThzEvidenceReviewById.get("mat-zinc-sulfide-wurtzite")?.sourceIds,
    ).toEqual(["src-thz-zns"]);
  });
});
