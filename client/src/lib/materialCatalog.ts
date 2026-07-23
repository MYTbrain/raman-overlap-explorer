import {
  biMgCollections,
  biMgMaterialPhases,
  biMgModes,
  biMgSpectra,
} from "./biMgPreset";
import {
  collectionSeedCuration,
  comparisonPresets,
  materialCollections,
  neutralPresetMaterialIds,
} from "./collectionPresets";
import {
  SCIENTIFIC_CORPUS_CURATION_DATE,
  SCIENTIFIC_CORPUS_SCHEMA_VERSION,
  SCIENTIFIC_CORPUS_VERSION,
  curationIssues,
  scientificMaterialRecords,
  scientificMaterials,
  scientificModes,
  scientificSources,
  scientificSpectra,
  type CurationIssue,
  type CurationState,
  type ScientificMaterialRecord,
  type SeedCurationRecord,
} from "./scientificCorpus";
import { legacyMaterialEvidenceById } from "./thzEvidence";

export type {
  CurationIssue,
  CurationState,
  ScientificMaterialRecord,
  SeedCurationRecord,
};

export const CATALOG_SCHEMA_VERSION = SCIENTIFIC_CORPUS_SCHEMA_VERSION;
export const CATALOG_CORPUS_VERSION = SCIENTIFIC_CORPUS_VERSION;
export const CATALOG_CURATION_DATE = SCIENTIFIC_CORPUS_CURATION_DATE;

export const materialCatalog = [
  ...biMgMaterialPhases,
  ...scientificMaterials,
] as const;

export const ramanSpectrumCatalog = [
  ...biMgSpectra,
  ...scientificSpectra,
] as const;

export const ramanModeCatalog = [...biMgModes, ...scientificModes] as const;

export const evidenceSourceCatalog = scientificSources;
export const materialCollectionCatalog = [
  ...biMgCollections,
  ...materialCollections,
] as const;
export const comparisonPresetCatalog = comparisonPresets;
export const curationRecordCatalog = collectionSeedCuration;
export const curationIssueCatalog = curationIssues;

export const materialById = new Map(
  materialCatalog.map((material) => [material.id, material]),
);

export const spectrumByMaterialId = new Map(
  ramanSpectrumCatalog.map((spectrum) => [spectrum.materialId, spectrum]),
);

export const sourceById = new Map(
  evidenceSourceCatalog.map((source) => [source.id, source]),
);

export const collectionById = new Map(
  materialCollectionCatalog.map((collection) => [collection.id, collection]),
);

export const presetById = new Map(
  comparisonPresetCatalog.map((preset) => [preset.id, preset]),
);

export interface MaterialProvenance {
  readonly materialId: string;
  readonly status: "source-backed" | "legacy-gap";
  readonly identitySourceIds: readonly string[];
  readonly phaseSourceIds: readonly string[];
  readonly spectrumSourceIds: readonly string[];
  readonly issueIds: readonly string[];
  readonly curatedAt: string;
  readonly corpusVersion: string;
}

const scientificRecordByMaterialId = new Map(
  scientificMaterialRecords.map((record) => [record.material.id, record]),
);

export const materialProvenanceCatalog: readonly MaterialProvenance[] =
  materialCatalog.map((material) => {
    const scientificRecord = scientificRecordByMaterialId.get(material.id);
    const spectrum = spectrumByMaterialId.get(material.id);
    const legacyEvidence = legacyMaterialEvidenceById.get(material.id);
    const issueIds = curationIssueCatalog
      .filter((issue) =>
        (issue.materialIds as readonly string[]).includes(material.id),
      )
      .map(({ id }) => id);

    if (scientificRecord) {
      return {
        materialId: material.id,
        status: "source-backed",
        identitySourceIds: scientificRecord.identitySourceIds,
        phaseSourceIds: scientificRecord.phaseSourceIds,
        spectrumSourceIds: spectrum?.sourceIds ?? [],
        issueIds,
        curatedAt: scientificRecord.curatedAt,
        corpusVersion: scientificRecord.corpusVersion,
      };
    }

    if (legacyEvidence) {
      return {
        materialId: material.id,
        status: "source-backed",
        identitySourceIds: legacyEvidence.identitySourceIds,
        phaseSourceIds: legacyEvidence.phaseSourceIds,
        spectrumSourceIds: spectrum?.sourceIds ?? legacyEvidence.ramanSourceIds,
        issueIds,
        curatedAt: CATALOG_CURATION_DATE,
        corpusVersion: CATALOG_CORPUS_VERSION,
      };
    }

    return {
      materialId: material.id,
      status: "legacy-gap",
      identitySourceIds: [],
      phaseSourceIds: [],
      spectrumSourceIds: [],
      issueIds,
      curatedAt: CATALOG_CURATION_DATE,
      corpusVersion: CATALOG_CORPUS_VERSION,
    };
  });

export const materialProvenanceById = new Map(
  materialProvenanceCatalog.map((record) => [record.materialId, record]),
);

export function getPresetMaterialIds(presetId: string): readonly string[] {
  if (presetId === "bi-mg") {
    return presetById.get(presetId)?.defaultMaterialIds ?? [];
  }

  if (presetId in neutralPresetMaterialIds) {
    return neutralPresetMaterialIds[
      presetId as keyof typeof neutralPresetMaterialIds
    ];
  }

  return presetById.get(presetId)?.defaultMaterialIds ?? [];
}
