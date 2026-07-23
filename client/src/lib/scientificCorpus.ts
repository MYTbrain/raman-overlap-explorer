import type {
  EvidenceSource,
  MaterialPhase,
  RamanMode,
  RamanSpectrum,
} from "./comparisonEngine";
import {
  EXPANDED_SCIENTIFIC_MATERIAL_IDS,
  expandedScientificMaterialDefinitions,
  expandedScientificSources,
  expandedScientificSpectra,
} from "./scientificCorpusExpansion";
import {
  THZ_EVIDENCE_CURATION_DATE,
  THZ_EVIDENCE_VERSION,
  thzEvidenceSources,
} from "./thzEvidence";

export const SCIENTIFIC_CORPUS_SCHEMA_VERSION = "2.0.0";
export const SCIENTIFIC_CORPUS_VERSION = THZ_EVIDENCE_VERSION;
export const SCIENTIFIC_CORPUS_CURATION_DATE = THZ_EVIDENCE_CURATION_DATE;

export type CurationState =
  | "resolved"
  | "ambiguous"
  | "unresolved"
  | "excluded-with-reason";

export interface SeedCurationRecord {
  readonly collectionId: string;
  readonly seedLabel: string;
  readonly seedIndex: number;
  readonly state: CurationState;
  readonly materialId?: string;
  readonly materialIds?: readonly string[];
  readonly candidateMaterialIds?: readonly string[];
  readonly rationale: string;
  readonly sourceIds: readonly string[];
  readonly curatedAt: string;
  readonly corpusVersion: string;
}

export interface ScientificMaterialRecord {
  readonly material: MaterialPhase;
  readonly spectrumId: string;
  readonly identitySourceIds: readonly string[];
  readonly phaseSourceIds: readonly string[];
  readonly curatedAt: string;
  readonly corpusVersion: string;
}

export interface CurationIssue {
  readonly id: string;
  readonly category:
    | "legacy-provenance-gap"
    | "phase-discrepancy"
    | "measurement-gap";
  readonly state: "open" | "documented";
  readonly severity: "information" | "warning";
  readonly materialIds: readonly string[];
  readonly summary: string;
  readonly detail: string;
  readonly sourceIds: readonly string[];
  readonly curatedAt: string;
  readonly corpusVersion: string;
}

const commonSourceFields = {
  retrievedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
  curationDate: SCIENTIFIC_CORPUS_CURATION_DATE,
  corpusVersion: SCIENTIFIC_CORPUS_VERSION,
} as const;

/**
 * Bibliographic facts and small sets of peak metadata are transcribed here.
 * No article text, figure, or complete third-party spectrum is redistributed.
 */
export const scientificSources = [
  {
    id: "src-materials-project-mp-149",
    title: "Materials Project record mp-149: Si",
    kind: "database",
    databaseName: "Materials Project",
    permanentUrl: "https://next-gen.materialsproject.org/materials/mp-149",
    license: "Public database record; no raw structure redistributed",
    redistributionNotes:
      "Only the stable record identifier and phase identity are referenced.",
    ...commonSourceFields,
  },
  {
    id: "src-silicon-parker-1967",
    title: "Raman Scattering by Silicon and Germanium",
    kind: "publication",
    authors: ["J. H. Parker Jr.", "D. W. Feldman", "M. Ashkin"],
    publicationYear: 1967,
    doi: "10.1103/PhysRev.155.712",
    permanentUrl: "https://doi.org/10.1103/PhysRev.155.712",
    license: "Publisher terms; measured peak facts transcribed",
    redistributionNotes:
      "No article text, figure, or full spectrum is redistributed.",
    ...commonSourceFields,
  },
  {
    id: "src-quartz-rruff-r040031",
    title: "RRUFF Quartz R040031",
    kind: "database",
    databaseName: "RRUFF",
    permanentUrl: "https://rruff.info/Quartz/R040031",
    license: "RRUFF record terms; no raw spectrum redistributed",
    redistributionNotes:
      "The stable record identifier, confirmed identity, measurement metadata, and rounded reference peaks are cited.",
    ...commonSourceFields,
  },
  {
    id: "src-quartz-etchepare-1974",
    title: "Vibrational normal modes of SiO2. I. alpha and beta quartz",
    kind: "publication",
    authors: ["J. Etchepare", "M. Merian", "L. Smetankine"],
    publicationYear: 1974,
    doi: "10.1063/1.1681287",
    permanentUrl: "https://doi.org/10.1063/1.1681287",
    license: "Publisher terms; bibliographic and mode facts transcribed",
    redistributionNotes:
      "No article text, figure, or full spectrum is redistributed.",
    ...commonSourceFields,
  },
  {
    id: "src-zinc-bolotin-2001",
    title:
      "Analysis of dispersion of long-wavelength optical phonons in zinc with the help of light scattering",
    kind: "publication",
    authors: [
      "G. A. Bolotin",
      "Yu. I. Kuzmin",
      "Yu. V. Knyazev",
      "Yu. S. Ponosov",
      "C. Thomsen",
    ],
    publicationYear: 2001,
    doi: "10.1134/1.1410613",
    permanentUrl: "https://doi.org/10.1134/1.1410613",
    license: "Publisher terms; measured peak facts transcribed",
    redistributionNotes:
      "No article text, figure, or full spectrum is redistributed; the rounded room-temperature peak includes an explicit uncertainty.",
    ...commonSourceFields,
  },
  {
    id: "src-hydrogen-lamperti-2023",
    title: "Stimulated Raman scattering metrology of molecular hydrogen",
    kind: "publication",
    authors: [
      "M. Lamperti",
      "L. Rutkowski",
      "D. Ronchetti",
      "D. Gatti",
      "R. Gotti",
      "G. Cerullo",
      "F. Thibault",
      "H. Jozwiak",
      "S. Wojtewicz",
      "P. Maslowski",
      "P. Wcislo",
      "D. Polli",
      "M. Marangoni",
    ],
    publicationYear: 2023,
    doi: "10.1038/s42005-023-01187-z",
    permanentUrl: "https://doi.org/10.1038/s42005-023-01187-z",
    license: "Creative Commons Attribution 4.0 International",
    redistributionNotes:
      "The reported zero-pressure line center and measurement conditions are transcribed with attribution.",
    ...commonSourceFields,
  },
  {
    id: "src-diamond-rruff-r050204",
    title: "RRUFF Diamond R050204",
    kind: "database",
    databaseName: "RRUFF",
    permanentUrl: "https://rruff.info/all/X05/R050204",
    license: "RRUFF record terms; no raw spectrum redistributed",
    redistributionNotes:
      "Only the stable record identifier, confirmed identity, and phase metadata are cited.",
    ...commonSourceFields,
  },
  {
    id: "src-diamond-krishnan-1945",
    title: "Raman Spectrum of Diamond",
    kind: "publication",
    authors: ["R. S. Krishnan"],
    publicationYear: 1945,
    doi: "10.1038/155171a0",
    permanentUrl: "https://doi.org/10.1038/155171a0",
    license: "Publisher terms; measured peak facts transcribed",
    redistributionNotes:
      "No article text, figure, or full spectrum is redistributed.",
    ...commonSourceFields,
  },
  ...expandedScientificSources,
  ...thzEvidenceSources,
  {
    id: "src-legacy-bi-mg-raman",
    title: "Legacy Bi and Mg Raman reference corpus",
    kind: "repository",
    permanentUrl:
      "https://github.com/MYTbrain/raman-overlap-explorer/blob/c1f2defe34c1ef41b3aa183ea3d0916a461917fc/client/src/lib/ramanData.ts",
    license: "MIT application repository",
    redistributionNotes:
      "Legacy values are preserved in place, but their original publications and measurement conditions were not recorded.",
    ...commonSourceFields,
  },
  {
    id: "src-legacy-electrodynamic-cards",
    title: "Legacy descriptive electrodynamic cards",
    kind: "repository",
    permanentUrl:
      "https://github.com/MYTbrain/raman-overlap-explorer/blob/c1f2defe34c1ef41b3aa183ea3d0916a461917fc/client/src/lib/electroData.ts",
    license: "MIT application repository",
    redistributionNotes:
      "The descriptive cards are retained, but property-level citations and measurement conditions were not recorded.",
    ...commonSourceFields,
  },
] satisfies EvidenceSource[];

const siliconId = "mat-silicon-diamond-cubic";
const quartzId = "mat-quartz-alpha";
const zincId = "mat-zinc-hcp";
const hydrogenId = "mat-hydrogen-gas";
const diamondId = "mat-diamond-cubic";

export const SCIENTIFIC_MATERIAL_IDS = {
  silicon: siliconId,
  quartz: quartzId,
  zinc: zincId,
  hydrogen: hydrogenId,
  diamond: diamondId,
  ...EXPANDED_SCIENTIFIC_MATERIAL_IDS,
} as const;

const scientificMaterialDefinitions = [
  {
    material: {
      id: siliconId,
      name: "Silicon (diamond cubic)",
      formula: "Si",
      aliases: ["crystalline silicon", "c-Si", "Si-I", "silicon wafer"],
      elements: ["Si"],
      materialClass: ["elemental semiconductor", "covalent crystal"],
      phase: "diamond cubic",
      polymorph: "Si-I",
      crystalSystem: "cubic",
      spaceGroup: "Fd-3m",
      structureIds: [
        {
          scheme: "Materials Project",
          value: "mp-149",
          url: "https://next-gen.materialsproject.org/materials/mp-149",
        },
      ],
      description:
        "Ambient diamond-cubic crystalline silicon represented by its measured first-order zone-center optical phonon.",
      collectionIds: ["12d8ba7d", "e14f067b"],
    },
    spectrumId: `${siliconId}:parker-1967`,
    identitySourceIds: ["src-materials-project-mp-149"],
    phaseSourceIds: ["src-materials-project-mp-149", "src-silicon-parker-1967"],
  },
  {
    material: {
      id: quartzId,
      name: "Quartz (alpha)",
      formula: "SiO2",
      aliases: ["alpha-quartz", "low quartz", "crystalline silica"],
      elements: ["Si", "O"],
      materialClass: ["oxide", "silicate mineral", "piezoelectric crystal"],
      phase: "low-temperature alpha-quartz",
      polymorph: "alpha-quartz",
      crystalSystem: "trigonal",
      spaceGroup: "P3_121 or P3_221 enantiomorph",
      structureIds: [
        {
          scheme: "RRUFF",
          value: "R040031",
          url: "https://rruff.info/Quartz/R040031",
        },
      ],
      description:
        "Low-temperature crystalline SiO2 phase with experimentally established Raman fingerprint bands.",
      collectionIds: ["12d8ba7d"],
    },
    spectrumId: `${quartzId}:rruff-r040031`,
    identitySourceIds: ["src-quartz-rruff-r040031"],
    phaseSourceIds: ["src-quartz-rruff-r040031", "src-quartz-etchepare-1974"],
  },
  {
    material: {
      id: zincId,
      name: "Zinc (hexagonal close-packed)",
      formula: "Zn",
      aliases: ["hexagonal zinc", "hcp zinc", "metallic zinc"],
      elements: ["Zn"],
      materialClass: ["elemental metal", "conductor"],
      phase: "hexagonal close-packed",
      polymorph: "ambient zinc",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3/mmc",
      description:
        "Ambient hexagonal zinc single crystal represented by its Raman-active E2g optical phonon.",
      collectionIds: ["499e563f", "86a2fa56"],
    },
    spectrumId: `${zincId}:bolotin-2001`,
    identitySourceIds: ["src-zinc-bolotin-2001"],
    phaseSourceIds: ["src-zinc-bolotin-2001"],
  },
  {
    material: {
      id: hydrogenId,
      name: "Molecular hydrogen (gas)",
      formula: "H2",
      aliases: ["hydrogen gas", "dihydrogen", "H2 gas"],
      elements: ["H"],
      materialClass: ["molecular gas"],
      phase: "molecular gas",
      description:
        "Molecular hydrogen gas represented by the measured Q(1) fundamental rovibrational Raman line.",
      collectionIds: ["499e563f", "86a2fa56", "e14f067b"],
    },
    spectrumId: `${hydrogenId}:lamperti-2023`,
    identitySourceIds: ["src-hydrogen-lamperti-2023"],
    phaseSourceIds: ["src-hydrogen-lamperti-2023"],
  },
  {
    material: {
      id: diamondId,
      name: "Diamond (cubic)",
      formula: "C",
      aliases: ["cubic diamond", "diamond carbon"],
      elements: ["C"],
      materialClass: ["elemental solid", "wide-gap semiconductor"],
      phase: "cubic diamond",
      polymorph: "diamond",
      crystalSystem: "cubic",
      spaceGroup: "Fd-3m",
      structureIds: [
        {
          scheme: "RRUFF",
          value: "R050204",
          url: "https://rruff.info/all/X05/R050204",
        },
      ],
      description:
        "Cubic diamond with the characteristic triply degenerate first-order Raman mode.",
      collectionIds: [],
    },
    spectrumId: `${diamondId}:krishnan-1945`,
    identitySourceIds: ["src-diamond-rruff-r050204"],
    phaseSourceIds: ["src-diamond-rruff-r050204", "src-diamond-krishnan-1945"],
  },
  ...expandedScientificMaterialDefinitions,
] satisfies readonly Omit<
  ScientificMaterialRecord,
  "curatedAt" | "corpusVersion"
>[];

export const scientificMaterialRecords: readonly ScientificMaterialRecord[] =
  scientificMaterialDefinitions.map((record) => ({
    ...record,
    curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
    corpusVersion: SCIENTIFIC_CORPUS_VERSION,
  }));

export const scientificMaterials: readonly MaterialPhase[] =
  scientificMaterialRecords.map(({ material }) => material);

function mode(
  materialId: string,
  suffix: string,
  shiftCm1: number,
  sourceId: string,
  details: Pick<RamanMode, "symmetry" | "assignment" | "uncertaintyCm1">,
): RamanMode {
  return {
    id: `${materialId}:mode:${suffix}`,
    materialId,
    shiftCm1,
    symmetry: details.symmetry,
    assignment: details.assignment,
    uncertaintyCm1: details.uncertaintyCm1,
    evidenceType: "experimental",
    sourceId,
  };
}

const spectraByMaterial: Readonly<Record<string, RamanSpectrum>> = {
  [siliconId]: {
    id: `${siliconId}:parker-1967`,
    materialId: siliconId,
    label: "Single-crystal silicon at 300 K",
    modes: [
      mode(siliconId, "520.2", 520.2, "src-silicon-parker-1967", {
        symmetry: "F2g",
        assignment: "Zone-center optical phonon",
        uncertaintyCm1: 0.5,
      }),
    ],
    conditions: {
      temperatureK: 300,
      sampleForm: "single crystal",
      notes: "Argon-laser Raman measurement reported at room temperature.",
    },
    evidenceType: "experimental",
    sourceIds: ["src-silicon-parker-1967"],
  },
  [quartzId]: {
    id: `${quartzId}:rruff-r040031`,
    materialId: quartzId,
    label: "RRUFF R040031 alpha-quartz reference bands",
    modes: [
      mode(quartzId, "128", 128, "src-quartz-rruff-r040031", {
        symmetry: "E",
        assignment: "Quartz lattice mode",
        uncertaintyCm1: 1,
      }),
      mode(quartzId, "206", 206, "src-quartz-rruff-r040031", {
        symmetry: "A1",
        assignment: "Quartz lattice mode",
        uncertaintyCm1: 1,
      }),
      mode(quartzId, "355", 355, "src-quartz-rruff-r040031", {
        symmetry: "A1",
        assignment: "Quartz lattice mode",
        uncertaintyCm1: 1,
      }),
      mode(quartzId, "464", 464, "src-quartz-rruff-r040031", {
        symmetry: "A1",
        assignment: "Si-O-Si symmetric stretching and bending",
        uncertaintyCm1: 1,
      }),
    ],
    conditions: {
      excitationWavelengthNm: 532,
      sampleForm: "unoriented crystalline specimen",
      notes:
        "Reference peak positions are rounded to the nearest inverse centimeter; the RRUFF record also contains oriented measurements.",
    },
    evidenceType: "experimental",
    sourceIds: ["src-quartz-rruff-r040031", "src-quartz-etchepare-1974"],
  },
  [zincId]: {
    id: `${zincId}:bolotin-2001`,
    materialId: zincId,
    label: "Hexagonal zinc E2g mode at 300 K",
    modes: [
      mode(zincId, "e2g-300k", 71, "src-zinc-bolotin-2001", {
        symmetry: "E2g",
        assignment: "Long-wavelength optical phonon",
        uncertaintyCm1: 1,
      }),
    ],
    conditions: {
      temperatureK: 300,
      orientation: "backscattering with phonon wave vector parallel to c",
      sampleForm: "single crystal",
      notes:
        "The integer room-temperature shift is read conservatively from the published temperature-dependence plot; the stated uncertainty covers graph reading and spectral resolution.",
    },
    evidenceType: "experimental",
    sourceIds: ["src-zinc-bolotin-2001"],
  },
  [hydrogenId]: {
    id: `${hydrogenId}:lamperti-2023`,
    materialId: hydrogenId,
    label: "Molecular hydrogen Q(1) fundamental line",
    modes: [
      mode(hydrogenId, "q1-1-0", 4155.25379, "src-hydrogen-lamperti-2023", {
        assignment: "Q(1) fundamental 1-0 rovibrational transition",
        uncertaintyCm1: 0.00001,
      }),
    ],
    conditions: {
      temperatureK: 303.1,
      sampleForm: "molecular gas",
      notes:
        "Zero-pressure line center extrapolated from spectra measured from 0.05 to 4 bar.",
    },
    evidenceType: "experimental",
    sourceIds: ["src-hydrogen-lamperti-2023"],
  },
  [diamondId]: {
    id: `${diamondId}:krishnan-1945`,
    materialId: diamondId,
    label: "Cubic diamond characteristic Raman mode",
    modes: [
      mode(diamondId, "1332", 1332, "src-diamond-krishnan-1945", {
        symmetry: "F2g",
        assignment:
          "Triply degenerate relative vibration of the two carbon sublattices",
        uncertaintyCm1: 1,
      }),
    ],
    conditions: {
      sampleForm: "single crystal",
      notes:
        "Reference line position; the historical publication does not provide all modern measurement metadata.",
    },
    evidenceType: "experimental",
    sourceIds: ["src-diamond-krishnan-1945", "src-diamond-rruff-r050204"],
  },
};

export const scientificSpectra: readonly RamanSpectrum[] = [
  spectraByMaterial[siliconId],
  spectraByMaterial[quartzId],
  spectraByMaterial[zincId],
  spectraByMaterial[hydrogenId],
  spectraByMaterial[diamondId],
  ...expandedScientificSpectra,
];

export const scientificModes: readonly RamanMode[] = scientificSpectra.flatMap(
  ({ modes }) => modes,
);

export const scientificMaterialById = new Map(
  scientificMaterials.map((material) => [material.id, material]),
);

export const scientificSpectrumByMaterialId = new Map(
  scientificSpectra.map((spectrum) => [spectrum.materialId, spectrum]),
);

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

export const curationIssues: readonly CurationIssue[] = [
  {
    id: "issue-legacy-raman-provenance",
    category: "legacy-provenance-gap",
    state: "documented",
    severity: "information",
    materialIds: [...legacyMaterialIds],
    summary:
      "The legacy Bi/Mg Raman corpus is now linked to phase-specific source records.",
    detail:
      "Stable publication identifiers, specimen and measurement context, and experimental/reference qualifiers are recorded for every legacy phase. Source-exact mode sets replace the baseline where verified; retained rounded or incomplete subsets remain explicitly marked provisional and must not be presented as complete spectra.",
    sourceIds: [
      "src-legacy-bi-mg-raman",
      "src-bi2o3-alpha-ri",
      "src-bi2o3-alpha-beta-nanowire",
      "src-bi2o3-gamma-nano",
      "src-bivo4-ri",
      "src-bifeo3-raman",
      "src-bi2s3-bulk-qd",
      "src-bichalcogenide-ri",
      "src-mgco3-raman",
      "src-epsomite-raman",
      "src-forsterite-raman",
      "src-mgal2o4-ri",
      "src-mgtio3-raman",
      "src-mgwo4-raman",
      "src-mgo-raman-surface",
    ],
    curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
    corpusVersion: SCIENTIFIC_CORPUS_VERSION,
  },
  {
    id: "issue-legacy-property-provenance",
    category: "legacy-provenance-gap",
    state: "documented",
    severity: "information",
    materialIds: [...legacyMaterialIds],
    summary:
      "The active electrodynamic registry is source-backed; legacy descriptive cards are archival.",
    detail:
      "Structured active records carry publication links, evidence type, specimen scope, measurement conditions, and explicit gap states. The earlier descriptive cards remain available only as historical application context; their uncited numerical values and significance statements are not active scientific evidence.",
    sourceIds: [
      "src-legacy-electrodynamic-cards",
      "src-bi2o3-alpha-ir",
      "src-bivo4-thz",
      "src-bifeo3-thz-spin",
      "src-bifeo3-thz-broadband",
      "src-bichalcogenide-thz",
      "src-bi2se3-thz-film",
      "src-bi2se3-thz-nanoplate",
      "src-bi2te3-thz-film",
      "src-mgco3-pressure-ir",
      "src-epsomite-thz",
      "src-forsterite-thz",
      "src-mgal2o4-thz",
      "src-mgtio3-fir",
      "src-mgo-thz-low",
      "src-mgo-thz-wide",
    ],
    curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
    corpusVersion: SCIENTIFIC_CORPUS_VERSION,
  },
  {
    id: "issue-mgwo4-phase-discrepancy",
    category: "phase-discrepancy",
    state: "documented",
    severity: "information",
    materialIds: ["mg-mgwo4"],
    summary: "The MgWO4 phase scope is resolved.",
    detail:
      "The canonical ambient material is monoclinic P2/c wolframite MgWO4, supported by the complete single-crystal Raman record. A reported tetragonal product is limited to its preparation-specific 600 °C treatment and remains a separate phase record rather than an ambient-property label.",
    sourceIds: ["src-mgwo4-raman", "src-mgwo4-phase-2026"],
    curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
    corpusVersion: SCIENTIFIC_CORPUS_VERSION,
  },
] satisfies readonly CurationIssue[];

export const scientificCorpusManifest = {
  schemaVersion: SCIENTIFIC_CORPUS_SCHEMA_VERSION,
  corpusVersion: SCIENTIFIC_CORPUS_VERSION,
  curatedAt: SCIENTIFIC_CORPUS_CURATION_DATE,
  materialIds: scientificMaterials.map(({ id }) => id),
  spectrumIds: scientificSpectra.map(({ id }) => id),
  sourceIds: scientificSources.map(({ id }) => id),
  licenseNotes:
    "This repository stores cited bibliographic facts and compact peak metadata only. It does not redistribute third-party articles, figures, or complete spectra.",
} as const;
