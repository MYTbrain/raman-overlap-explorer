import { SCIENTIFIC_MATERIAL_IDS } from "./scientificCorpus";
import { curatedElectrodynamicProperties } from "./thzEvidence";
import { THZ_EVIDENCE_CURATION_DATE } from "./thzEvidence";

export type MaterialThzReviewStatus =
  | "direct-thz"
  | "far-infrared"
  | "context-only"
  | "reviewed-gap";

export interface MaterialThzEvidenceReview {
  readonly materialId: string;
  readonly status: MaterialThzReviewStatus;
  readonly summary: string;
  readonly propertyRecordIds: readonly string[];
  readonly sourceIds: readonly string[];
  readonly reviewedAt: string;
}

const legacyMaterialIds = [
  "bi-alpha-bi2o3",
  "bi-beta-bi2o3",
  "bi-gamma-bi2o3",
  "bi-bivo4",
  "bi-bifeo3",
  "bi-bi2s3",
  "bi-bi2te3",
  "bi-bi2se3",
  "mg-mgco3",
  "mg-mgso4-7h2o",
  "mg-mg2sio4",
  "mg-mgal2o4",
  "mg-mgtio3",
  "mg-mgwo4",
  "mg-mgo",
] as const;

const allReviewedMaterialIds = [
  ...legacyMaterialIds,
  ...Object.values(SCIENTIFIC_MATERIAL_IDS),
] as const;

const explicitReviewNotes = new Map<string, string>([
  [
    "bi-beta-bi2o3",
    "Phase-specific Raman evidence was located, but no qualifying direct THz or far-infrared property measurement was found for this beta phase.",
  ],
  [
    "bi-gamma-bi2o3",
    "The stabilized nanoparticle Raman record is sourced; a qualifying phase-specific direct THz property measurement was not located.",
  ],
  [
    "bi-bi2s3",
    "Bulk and quantum-dot Raman records are specimen-resolved; no qualifying direct THz property measurement was located.",
  ],
  [
    "mg-mgwo4",
    "The ambient monoclinic Raman spectrum and calculated infrared modes are documented, but a direct ambient THz dielectric measurement was not located.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.zinc,
    "The hcp zinc Raman phase is documented; no qualifying phase-specific direct THz response record was located.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite,
    "The located ZnS THz specimen contained only 2–4% wurtzite in a 96–98% zincblende single crystal, so it cannot support an independently phase-resolved wurtzite property record.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.pyrolusite,
    "Polarized Raman supports spin-lattice coupling, while the located GHz composite response is non-intrinsic and non-THz; no direct THz resonance is claimed.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.hausmannite,
    "Magnetodielectric and magnetostructural coupling are documented outside the THz regime; no direct THz response is claimed.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.troilite,
    "Pressure-dependent infrared/electronic context is specimen- and condition-scoped; no ambient direct THz response is claimed.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.mackinawite,
    "Transport and magnetic-order context is documented, but no qualifying direct THz measurement was located.",
  ],
  [
    SCIENTIFIC_MATERIAL_IDS.alphaNickelSulfide,
    "Optical and electronic-transition context is documented for alpha-NiS; no direct sub-THz record is claimed.",
  ],
]);

const explicitReviewSourceIds = new Map<string, readonly string[]>([
  [SCIENTIFIC_MATERIAL_IDS.zincSulfideWurtzite, ["src-thz-zns"]],
]);

function defaultSummary(status: MaterialThzReviewStatus): string {
  if (status === "direct-thz") {
    return "At least one phase- and specimen-scoped direct THz measurement is linked in the active property ledger.";
  }
  if (status === "far-infrared") {
    return "A phase- and specimen-scoped far-infrared response is linked; this does not imply complete low-THz coverage.";
  }
  if (status === "context-only") {
    return "Relevant electrodynamic context is linked outside a qualifying direct THz measurement window.";
  }
  return "The material was reviewed, but no qualifying phase-specific direct THz or far-infrared record is active in this corpus.";
}

export const materialThzEvidenceReviews: readonly MaterialThzEvidenceReview[] =
  allReviewedMaterialIds.map((materialId) => {
    const properties = curatedElectrodynamicProperties.filter(
      (property) => property.materialId === materialId,
    );
    const status: MaterialThzReviewStatus = properties.some(
      ({ thzApplicability }) => thzApplicability === "direct-thz",
    )
      ? "direct-thz"
      : properties.some(
            ({ thzApplicability }) => thzApplicability === "far-infrared",
          )
        ? "far-infrared"
        : properties.length
          ? "context-only"
          : "reviewed-gap";

    return {
      materialId,
      status,
      summary: explicitReviewNotes.get(materialId) ?? defaultSummary(status),
      propertyRecordIds: properties.map(({ id }) => id),
      sourceIds: Array.from(
        new Set(
          [
            ...properties.map(({ sourceId }) => sourceId),
            ...(explicitReviewSourceIds.get(materialId) ?? []),
          ].filter((sourceId): sourceId is string => Boolean(sourceId)),
        ),
      ),
      reviewedAt: THZ_EVIDENCE_CURATION_DATE,
    };
  });

export const materialThzEvidenceReviewById = new Map(
  materialThzEvidenceReviews.map((review) => [review.materialId, review]),
);
