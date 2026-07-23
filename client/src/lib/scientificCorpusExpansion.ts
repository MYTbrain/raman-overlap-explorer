import type {
  EvidenceSource,
  MaterialPhase,
  RamanEvidenceType,
  RamanMode,
  RamanSpectrum,
} from "./comparisonEngine";

export const EXPANDED_CORPUS_VERSION = "2026-07-22.seed2";
export const EXPANDED_CORPUS_CURATION_DATE = "2026-07-22";

const sourceDefaults = {
  retrievedAt: EXPANDED_CORPUS_CURATION_DATE,
  curationDate: EXPANDED_CORPUS_CURATION_DATE,
  corpusVersion: EXPANDED_CORPUS_VERSION,
  license: "Source access terms apply; reported scientific facts transcribed",
  redistributionNotes:
    "Only bibliographic metadata and a compact set of reported peak positions are stored; no article text, figure, or complete spectrum is redistributed.",
} as const;

export const expandedScientificSources = [
  {
    id: "src-amorphous-silicon-lind-2011",
    title: "Raman spectroscopy of thin-film silicon on woven polyester",
    kind: "publication",
    authors: ["H. Lind", "J. Wilson", "R. Mather"],
    publicationYear: 2011,
    doi: "10.1002/pssa.201127148",
    permanentUrl: "https://doi.org/10.1002/pssa.201127148",
    ...sourceDefaults,
  },
  {
    id: "src-cristobalite-rodgers-2003",
    title:
      "Laser Raman identification of silica phases comprising microtextural components of sinters",
    kind: "publication",
    authors: ["K. A. Rodgers", "W. A. Hampton"],
    publicationYear: 2003,
    doi: "10.1180/0026461036710079",
    permanentUrl: "https://doi.org/10.1180/0026461036710079",
    ...sourceDefaults,
  },
  {
    id: "src-coesite-spray-2018",
    title:
      "Quartz-coesite-stishovite relations in shocked metaquartzites from the Vredefort impact structure, South Africa",
    kind: "publication",
    authors: ["J. G. Spray"],
    publicationYear: 2018,
    doi: "10.1111/maps.12997",
    permanentUrl: "https://doi.org/10.1111/maps.12997",
    ...sourceDefaults,
  },
  {
    id: "src-stishovite-hemley-1986",
    title: "Raman spectrum of natural and synthetic stishovite",
    kind: "publication",
    authors: ["R. J. Hemley", "H.-K. Mao", "E. C. T. Chao"],
    publicationYear: 1986,
    doi: "10.1007/BF00308345",
    permanentUrl: "https://pubs.usgs.gov/publication/70015657",
    ...sourceDefaults,
  },
  {
    id: "src-corundum-kadleikova-2001",
    title: "Raman spectra of synthetic sapphire",
    kind: "publication",
    authors: ["M. Kadleíková", "J. Breza", "M. Veselý"],
    publicationYear: 2001,
    doi: "10.1016/S0026-2692(01)00087-8",
    permanentUrl: "https://doi.org/10.1016/S0026-2692(01)00087-8",
    ...sourceDefaults,
  },
  {
    id: "src-aln-wang-2013",
    title:
      "Influence of the crystal texture on Raman spectroscopy of AlN films prepared by pulse laser deposition",
    kind: "publication",
    authors: ["J. Wang", "D. Chen", "Y. Xu", "Q. Liu", "L. Zhang"],
    publicationYear: 2013,
    doi: "10.1155/2013/103602",
    permanentUrl: "https://doi.org/10.1155/2013/103602",
    ...sourceDefaults,
  },
  {
    id: "src-zno-millot-2010",
    title:
      "Anharmonic effects in ZnO optical phonons probed by Raman spectroscopy",
    kind: "publication",
    authors: [
      "M. Millot",
      "R. Tena-Zaera",
      "V. Munoz-Sanjose",
      "J.-M. Broto",
      "J. Gonzalez",
    ],
    publicationYear: 2010,
    doi: "10.1063/1.3387843",
    permanentUrl: "https://doi.org/10.1063/1.3387843",
    ...sourceDefaults,
  },
  {
    id: "src-zns-cheng-2009",
    title: "Raman scattering study of zinc blende and wurtzite ZnS",
    kind: "publication",
    authors: [
      "Y. C. Cheng",
      "C. Q. Jin",
      "F. Gao",
      "X. L. Wu",
      "W. Zhong",
      "S. H. Li",
      "P. K. Chu",
    ],
    publicationYear: 2009,
    doi: "10.1063/1.3270401",
    permanentUrl: "https://doi.org/10.1063/1.3270401",
    ...sourceDefaults,
  },
  {
    id: "src-cuprite-chang-2023",
    title:
      "In situ surface/interface generation on Cu2O nanostructures toward enhanced electrocatalytic CO2 reduction to ethylene using operando spectroscopy",
    kind: "publication",
    authors: ["F. Chang", "Y. Liu", "J. Wei", "L. Yang", "Z. Bai"],
    publicationYear: 2023,
    doi: "10.1039/D2QI01977A",
    permanentUrl: "https://doi.org/10.1039/D2QI01977A",
    ...sourceDefaults,
  },
  {
    id: "src-tenorite-goldstein-1989",
    title: "Raman scattering from cupric oxide",
    kind: "publication",
    publicationYear: 1989,
    doi: "10.1016/0038-1098(89)90457-2",
    permanentUrl: "https://doi.org/10.1016/0038-1098(89)90457-2",
    ...sourceDefaults,
  },
  {
    id: "src-beta-ga2o3-kranert-2016",
    title: "Raman tensor elements of beta-Ga2O3",
    kind: "publication",
    authors: ["C. Kranert", "C. Sturm", "R. Schmidt-Grund", "M. Grundmann"],
    publicationYear: 2016,
    doi: "10.1038/srep35964",
    permanentUrl: "https://doi.org/10.1038/srep35964",
    ...sourceDefaults,
  },
  {
    id: "src-gan-xi-2019",
    title:
      "Enhanced water splitting performance of GaN nanowires fabricated using anode aluminum oxide templates",
    kind: "publication",
    authors: ["X. Xi", "J. Li", "Z. Ma", "X. Li", "L. Zhao"],
    publicationYear: 2019,
    doi: "10.1039/C9RA01188A",
    permanentUrl: "https://doi.org/10.1039/C9RA01188A",
    license: "Creative Commons Attribution 3.0 Unported",
    redistributionNotes:
      "Only bibliographic metadata and the reported first-order phonon positions are stored.",
    retrievedAt: EXPANDED_CORPUS_CURATION_DATE,
    curationDate: EXPANDED_CORPUS_CURATION_DATE,
    corpusVersion: EXPANDED_CORPUS_VERSION,
  },
  {
    id: "src-graphite-nakamizo-1978",
    title: "Raman spectra of ground natural graphite",
    kind: "publication",
    publicationYear: 1978,
    doi: "10.1016/0008-6223(78)90043-X",
    permanentUrl: "https://doi.org/10.1016/0008-6223(78)90043-X",
    ...sourceDefaults,
  },
  {
    id: "src-iron-oxides-chamritski-2005",
    title:
      "Infrared- and Raman-active phonons of magnetite, maghemite, and hematite: a computer simulation and spectroscopic study",
    kind: "publication",
    authors: ["I. Chamritski", "G. Burns"],
    publicationYear: 2005,
    doi: "10.1021/jp048748h",
    permanentUrl: "https://doi.org/10.1021/jp048748h",
    ...sourceDefaults,
  },
  {
    id: "src-magnetite-shebanova-2003",
    title:
      "Raman spectroscopic study of magnetite (FeFe2O4): a new assignment for the vibrational spectrum",
    kind: "publication",
    authors: ["O. N. Shebanova", "P. Lazor"],
    publicationYear: 2003,
    doi: "10.1016/S0022-4596(03)00294-9",
    permanentUrl: "https://doi.org/10.1016/S0022-4596(03)00294-9",
    ...sourceDefaults,
  },
  {
    id: "src-pyrolusite-villacorta-2019",
    title:
      "Origin of the heat-induced improvement of catalytic activity and stability of manganese oxide electrocatalysts for water oxidation",
    kind: "publication",
    publicationYear: 2019,
    doi: "10.1039/C9TA05108B",
    permanentUrl: "https://doi.org/10.1039/C9TA05108B",
    ...sourceDefaults,
  },
  {
    id: "src-hausmannite-dubey-2015",
    title:
      "Charge storage mechanism of activated manganese oxide composites for pseudocapacitors",
    kind: "publication",
    publicationYear: 2015,
    doi: "10.1039/C5TA03334A",
    permanentUrl: "https://doi.org/10.1039/C5TA03334A",
    ...sourceDefaults,
  },
  {
    id: "src-troilite-zhou-2019",
    title:
      "Photoinduced semiconductor-metal transition in ultrathin troilite FeS nanosheets to trigger efficient hydrogen evolution",
    kind: "publication",
    authors: ["G. Zhou", "Y. Shan", "L. Wang"],
    publicationYear: 2019,
    doi: "10.1038/s41467-019-08358-z",
    permanentUrl: "https://doi.org/10.1038/s41467-019-08358-z",
    license: "Creative Commons Attribution 4.0 International",
    redistributionNotes:
      "Only bibliographic metadata and the two reported room-temperature phonon positions are stored.",
    retrievedAt: EXPANDED_CORPUS_CURATION_DATE,
    curationDate: EXPANDED_CORPUS_CURATION_DATE,
    corpusVersion: EXPANDED_CORPUS_VERSION,
  },
  {
    id: "src-mackinawite-bourdoiseau-2008",
    title:
      "Characterisation of mackinawite by Raman spectroscopy: effects of crystallisation, drying and oxidation",
    kind: "publication",
    publicationYear: 2008,
    doi: "10.1016/j.corsci.2008.08.041",
    permanentUrl: "https://doi.org/10.1016/j.corsci.2008.08.041",
    ...sourceDefaults,
  },
  {
    id: "src-nis-labossiere-1998",
    title: "Raman spectra of nickel(II) sulfide",
    kind: "publication",
    publicationYear: 1998,
    doi: "10.1016/S0025-5408(98)00121-4",
    permanentUrl: "https://doi.org/10.1016/S0025-5408(98)00121-4",
    ...sourceDefaults,
  },
] satisfies EvidenceSource[];

export const EXPANDED_SCIENTIFIC_MATERIAL_IDS = {
  amorphousSilicon: "mat-silicon-amorphous-hydrogenated",
  cristobalite: "mat-cristobalite-alpha",
  coesite: "mat-coesite-monoclinic",
  stishovite: "mat-stishovite-tetragonal",
  corundum: "mat-corundum-alpha",
  aluminumNitride: "mat-aluminum-nitride-wurtzite",
  zincOxide: "mat-zinc-oxide-wurtzite",
  zincSulfideSphalerite: "mat-zinc-sulfide-sphalerite",
  zincSulfideWurtzite: "mat-zinc-sulfide-wurtzite",
  cuprite: "mat-copper-oxide-cuprite",
  tenorite: "mat-copper-oxide-tenorite",
  betaGalliumOxide: "mat-gallium-oxide-beta",
  galliumNitride: "mat-gallium-nitride-wurtzite",
  graphite: "mat-graphite-hexagonal",
  hematite: "mat-hematite-alpha",
  magnetite: "mat-magnetite-cubic",
  pyrolusite: "mat-pyrolusite-beta-mno2",
  hausmannite: "mat-hausmannite-mn3o4",
  troilite: "mat-iron-sulfide-troilite",
  mackinawite: "mat-iron-sulfide-mackinawite",
  alphaNickelSulfide: "mat-nickel-sulfide-alpha",
  betaNickelSulfide: "mat-nickel-sulfide-beta",
} as const;

export interface ExpandedScientificMaterialDefinition {
  readonly material: MaterialPhase;
  readonly spectrumId: string;
  readonly identitySourceIds: readonly string[];
  readonly phaseSourceIds: readonly string[];
}

function materialDefinition(
  material: MaterialPhase,
  sourceId: string,
): ExpandedScientificMaterialDefinition {
  return {
    material,
    spectrumId: `${material.id}:curated-reference`,
    identitySourceIds: [sourceId],
    phaseSourceIds: [sourceId],
  };
}

const ids = EXPANDED_SCIENTIFIC_MATERIAL_IDS;

export const expandedScientificMaterialDefinitions = [
  materialDefinition(
    {
      id: ids.amorphousSilicon,
      name: "Hydrogenated amorphous silicon",
      formula: "Si:H",
      aliases: ["a-Si:H", "amorphous silicon thin film"],
      elements: ["Si", "H"],
      materialClass: ["amorphous semiconductor", "thin-film semiconductor"],
      phase: "hydrogenated amorphous network",
      polymorph: "a-Si:H",
      description:
        "Hydrogenated amorphous silicon represented by its broad transverse-optical Raman band, kept distinct from crystalline Si-I.",
      collectionIds: ["12d8ba7d", "e14f067b"],
    },
    "src-amorphous-silicon-lind-2011",
  ),
  materialDefinition(
    {
      id: ids.cristobalite,
      name: "Cristobalite (alpha)",
      formula: "SiO2",
      aliases: ["low cristobalite", "alpha-cristobalite"],
      elements: ["Si", "O"],
      materialClass: ["oxide", "silica polymorph"],
      phase: "low-temperature cristobalite",
      polymorph: "alpha-cristobalite",
      crystalSystem: "tetragonal",
      spaceGroup: "P4_12_12 or P4_32_12 enantiomorph",
      description:
        "Low-temperature cristobalite represented by the diagnostic Raman band reported for cristobalite-rich silica.",
      collectionIds: ["12d8ba7d"],
    },
    "src-cristobalite-rodgers-2003",
  ),
  materialDefinition(
    {
      id: ids.coesite,
      name: "Coesite (monoclinic)",
      formula: "SiO2",
      aliases: ["coesite", "high-pressure silica"],
      elements: ["Si", "O"],
      materialClass: ["oxide", "silica polymorph", "high-pressure mineral"],
      phase: "coesite",
      polymorph: "monoclinic coesite",
      crystalSystem: "monoclinic",
      spaceGroup: "C2/c",
      description:
        "High-pressure SiO2 polymorph with a characteristic 521 cm-1 Raman fingerprint and supporting lattice bands.",
      collectionIds: ["12d8ba7d"],
    },
    "src-coesite-spray-2018",
  ),
  materialDefinition(
    {
      id: ids.stishovite,
      name: "Stishovite (tetragonal)",
      formula: "SiO2",
      aliases: ["stishovite", "rutile-structured silica"],
      elements: ["Si", "O"],
      materialClass: ["oxide", "silica polymorph", "high-pressure mineral"],
      phase: "stishovite",
      polymorph: "tetragonal stishovite",
      crystalSystem: "tetragonal",
      spaceGroup: "P4_2/mnm",
      description:
        "Rutile-structured high-pressure SiO2 represented by four assigned first-order Raman fundamentals.",
      collectionIds: ["12d8ba7d"],
    },
    "src-stishovite-hemley-1986",
  ),
  materialDefinition(
    {
      id: ids.corundum,
      name: "Corundum (alpha-alumina)",
      formula: "Al2O3",
      aliases: ["alpha-Al2O3", "sapphire", "corundum alumina"],
      elements: ["Al", "O"],
      materialClass: ["oxide", "ceramic", "wide-gap insulator"],
      phase: "alpha-alumina",
      polymorph: "corundum",
      crystalSystem: "trigonal",
      spaceGroup: "R-3c",
      description:
        "Corundum-structure alpha-Al2O3 represented by its seven allowed Raman phonons.",
      collectionIds: ["12d8ba7d", "499e563f", "86a2fa56"],
    },
    "src-corundum-kadleikova-2001",
  ),
  materialDefinition(
    {
      id: ids.aluminumNitride,
      name: "Aluminum nitride (wurtzite)",
      formula: "AlN",
      aliases: ["w-AlN", "hexagonal aluminum nitride"],
      elements: ["Al", "N"],
      materialClass: [
        "nitride",
        "wide-gap semiconductor",
        "piezoelectric crystal",
      ],
      phase: "wurtzite",
      polymorph: "hexagonal AlN",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3mc",
      description:
        "Wurtzite AlN with phase-specific transverse, longitudinal, and E2 Raman phonons.",
      collectionIds: ["12d8ba7d", "499e563f", "86a2fa56"],
    },
    "src-aln-wang-2013",
  ),
  materialDefinition(
    {
      id: ids.zincOxide,
      name: "Zinc oxide (wurtzite)",
      formula: "ZnO",
      aliases: ["zincite", "w-ZnO", "hexagonal zinc oxide"],
      elements: ["Zn", "O"],
      materialClass: [
        "oxide",
        "wide-gap semiconductor",
        "piezoelectric crystal",
      ],
      phase: "wurtzite",
      polymorph: "hexagonal ZnO",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3mc",
      description:
        "Ambient wurtzite ZnO represented conservatively by its characteristic E2(high) optical phonon.",
      collectionIds: ["499e563f", "86a2fa56"],
    },
    "src-zno-millot-2010",
  ),
  materialDefinition(
    {
      id: ids.zincSulfideSphalerite,
      name: "Zinc sulfide (sphalerite)",
      formula: "ZnS",
      aliases: ["zinc blende ZnS", "beta-ZnS", "cubic ZnS"],
      elements: ["Zn", "S"],
      materialClass: ["sulfide", "wide-gap semiconductor"],
      phase: "zinc blende",
      polymorph: "sphalerite",
      crystalSystem: "cubic",
      spaceGroup: "F-43m",
      description:
        "Cubic ZnS polymorph kept separate from hexagonal wurtzite ZnS.",
      collectionIds: ["499e563f", "86a2fa56"],
    },
    "src-zns-cheng-2009",
  ),
  materialDefinition(
    {
      id: ids.zincSulfideWurtzite,
      name: "Zinc sulfide (wurtzite)",
      formula: "ZnS",
      aliases: ["alpha-ZnS", "hexagonal ZnS", "w-ZnS"],
      elements: ["Zn", "S"],
      materialClass: ["sulfide", "wide-gap semiconductor", "polar crystal"],
      phase: "wurtzite",
      polymorph: "hexagonal ZnS",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3mc",
      description:
        "Hexagonal ZnS polymorph represented independently from cubic sphalerite.",
      collectionIds: ["499e563f", "86a2fa56"],
    },
    "src-zns-cheng-2009",
  ),
  materialDefinition(
    {
      id: ids.cuprite,
      name: "Cuprite",
      formula: "Cu2O",
      aliases: ["cuprous oxide", "copper(I) oxide"],
      elements: ["Cu", "O"],
      materialClass: ["oxide", "semiconductor"],
      phase: "cuprite",
      polymorph: "cubic Cu2O",
      crystalSystem: "cubic",
      spaceGroup: "Pn-3m",
      description:
        "Cubic copper(I) oxide represented by experimentally reported cuprite Raman features.",
      collectionIds: ["86a2fa56"],
    },
    "src-cuprite-chang-2023",
  ),
  materialDefinition(
    {
      id: ids.tenorite,
      name: "Tenorite",
      formula: "CuO",
      aliases: ["cupric oxide", "copper(II) oxide"],
      elements: ["Cu", "O"],
      materialClass: ["oxide", "semiconductor", "antiferromagnetic material"],
      phase: "tenorite",
      polymorph: "monoclinic CuO",
      crystalSystem: "monoclinic",
      spaceGroup: "C2/c",
      description:
        "Monoclinic CuO represented by the three room-temperature Raman modes identified on single crystal material.",
      collectionIds: ["86a2fa56"],
    },
    "src-tenorite-goldstein-1989",
  ),
  materialDefinition(
    {
      id: ids.betaGalliumOxide,
      name: "Gallium oxide (beta)",
      formula: "Ga2O3",
      aliases: ["beta-Ga2O3", "monoclinic gallium oxide"],
      elements: ["Ga", "O"],
      materialClass: ["oxide", "ultra-wide-gap semiconductor"],
      phase: "beta-gallium oxide",
      polymorph: "beta-Ga2O3",
      crystalSystem: "monoclinic",
      spaceGroup: "C2/m",
      description:
        "Stable monoclinic beta-Ga2O3 represented by all fifteen experimentally resolved Raman-active phonons.",
      collectionIds: ["86a2fa56"],
    },
    "src-beta-ga2o3-kranert-2016",
  ),
  materialDefinition(
    {
      id: ids.galliumNitride,
      name: "Gallium nitride (wurtzite)",
      formula: "GaN",
      aliases: ["w-GaN", "hexagonal gallium nitride"],
      elements: ["Ga", "N"],
      materialClass: [
        "nitride",
        "wide-gap semiconductor",
        "piezoelectric crystal",
      ],
      phase: "wurtzite",
      polymorph: "hexagonal GaN",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3mc",
      description:
        "Wurtzite GaN represented by four reported first-order optical phonons.",
      collectionIds: ["86a2fa56"],
    },
    "src-gan-xi-2019",
  ),
  materialDefinition(
    {
      id: ids.graphite,
      name: "Graphite (hexagonal)",
      formula: "C",
      aliases: ["hexagonal graphite", "AB-stacked graphite", "sp2 carbon"],
      elements: ["C"],
      materialClass: ["elemental solid", "semimetal", "layered material"],
      phase: "hexagonal graphite",
      polymorph: "graphite-2H",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3/mmc",
      description:
        "Hexagonal graphite represented by the intrinsic first-order G band; the C seed remains ambiguous between carbon polymorphs.",
      collectionIds: [],
    },
    "src-graphite-nakamizo-1978",
  ),
  materialDefinition(
    {
      id: ids.hematite,
      name: "Hematite",
      formula: "Fe2O3",
      aliases: ["alpha-Fe2O3", "ferric oxide"],
      elements: ["Fe", "O"],
      materialClass: ["oxide", "semiconductor", "antiferromagnetic material"],
      phase: "alpha-iron(III) oxide",
      polymorph: "hematite",
      crystalSystem: "trigonal",
      spaceGroup: "R-3c",
      description:
        "Corundum-structure alpha-Fe2O3 represented by its seven symmetry-allowed Raman phonons.",
      collectionIds: ["12d8ba7d", "e14f067b"],
    },
    "src-iron-oxides-chamritski-2005",
  ),
  materialDefinition(
    {
      id: ids.magnetite,
      name: "Magnetite",
      formula: "Fe3O4",
      aliases: ["iron(II,III) oxide", "inverse-spinel magnetite"],
      elements: ["Fe", "O"],
      materialClass: ["oxide", "ferrimagnetic material", "inverse spinel"],
      phase: "inverse spinel",
      polymorph: "magnetite",
      crystalSystem: "cubic",
      spaceGroup: "Fd-3m",
      description:
        "Cubic inverse-spinel Fe3O4 represented by four experimentally observed and assigned Raman phonons.",
      collectionIds: ["12d8ba7d", "e14f067b"],
    },
    "src-magnetite-shebanova-2003",
  ),
  materialDefinition(
    {
      id: ids.pyrolusite,
      name: "Pyrolusite",
      formula: "MnO2",
      aliases: ["beta-MnO2", "rutile manganese dioxide"],
      elements: ["Mn", "O"],
      materialClass: ["oxide", "battery material", "rutile-structure oxide"],
      phase: "beta-manganese dioxide",
      polymorph: "pyrolusite",
      crystalSystem: "tetragonal",
      spaceGroup: "P4_2/mnm",
      description:
        "Rutile-structure beta-MnO2 represented by the reported Eg and A1g oxygen vibrations.",
      collectionIds: ["12d8ba7d"],
    },
    "src-pyrolusite-villacorta-2019",
  ),
  materialDefinition(
    {
      id: ids.hausmannite,
      name: "Hausmannite",
      formula: "Mn3O4",
      aliases: ["manganese(II,III) oxide", "tetragonal manganese spinel"],
      elements: ["Mn", "O"],
      materialClass: ["oxide", "ferrimagnetic material", "spinel"],
      phase: "tetragonal spinel",
      polymorph: "hausmannite",
      crystalSystem: "tetragonal",
      spaceGroup: "I4_1/amd",
      description:
        "Mixed-valence Mn3O4 spinel represented by five reported Raman-active bands.",
      collectionIds: ["12d8ba7d"],
    },
    "src-hausmannite-dubey-2015",
  ),
  materialDefinition(
    {
      id: ids.troilite,
      name: "Troilite",
      formula: "FeS",
      aliases: ["stoichiometric iron sulfide", "hexagonal FeS"],
      elements: ["Fe", "S"],
      materialClass: ["sulfide", "magnetic material"],
      phase: "troilite",
      polymorph: "hexagonal FeS-I",
      crystalSystem: "hexagonal",
      spaceGroup: "P-62c",
      description:
        "Stoichiometric hexagonal FeS-I represented by two assigned room-temperature phonons.",
      collectionIds: ["e14f067b"],
    },
    "src-troilite-zhou-2019",
  ),
  materialDefinition(
    {
      id: ids.mackinawite,
      name: "Mackinawite",
      formula: "FeS",
      aliases: ["tetragonal FeS", "iron sulfide mackinawite"],
      elements: ["Fe", "S"],
      materialClass: ["sulfide", "layered material"],
      phase: "mackinawite",
      polymorph: "tetragonal FeS",
      crystalSystem: "tetragonal",
      spaceGroup: "P4/nmm",
      description:
        "Nanocrystalline tetragonal FeS represented by the two sharp bands measured immediately after precipitation.",
      collectionIds: ["e14f067b"],
    },
    "src-mackinawite-bourdoiseau-2008",
  ),
  materialDefinition(
    {
      id: ids.alphaNickelSulfide,
      name: "Nickel sulfide (alpha)",
      formula: "NiS",
      aliases: ["alpha-NiS", "hexagonal nickel monosulfide"],
      elements: ["Ni", "S"],
      materialClass: ["sulfide", "transition-metal compound"],
      phase: "alpha nickel sulfide",
      polymorph: "hexagonal alpha-NiS",
      crystalSystem: "hexagonal",
      spaceGroup: "P6_3/mmc",
      description:
        "Hexagonal alpha-NiS retained separately from the rhombohedral beta polymorph using its diagnostic shifted Raman band.",
      collectionIds: ["e14f067b"],
    },
    "src-nis-labossiere-1998",
  ),
  materialDefinition(
    {
      id: ids.betaNickelSulfide,
      name: "Nickel sulfide (beta)",
      formula: "NiS",
      aliases: ["beta-NiS", "rhombohedral nickel monosulfide"],
      elements: ["Ni", "S"],
      materialClass: ["sulfide", "transition-metal compound"],
      phase: "beta nickel sulfide",
      polymorph: "rhombohedral beta-NiS",
      crystalSystem: "rhombohedral",
      description:
        "Rhombohedral beta-NiS retained separately from the hexagonal alpha polymorph using its diagnostic Raman band.",
      collectionIds: ["e14f067b"],
    },
    "src-nis-labossiere-1998",
  ),
] satisfies readonly ExpandedScientificMaterialDefinition[];

function expandedMode(
  materialId: string,
  suffix: string,
  shiftCm1: number,
  sourceId: string,
  details: {
    readonly uncertaintyCm1: number;
    readonly symmetry?: string;
    readonly assignment: string;
    readonly fwhmCm1?: number;
    readonly evidenceType?: RamanEvidenceType;
  },
): RamanMode {
  return {
    id: `${materialId}:mode:${suffix}`,
    materialId,
    shiftCm1,
    uncertaintyCm1: details.uncertaintyCm1,
    symmetry: details.symmetry,
    assignment: details.assignment,
    fwhmCm1: details.fwhmCm1,
    evidenceType: details.evidenceType ?? "experimental",
    sourceId,
  };
}

type ModeInput = readonly [
  suffix: string,
  shiftCm1: number,
  uncertaintyCm1: number,
  symmetry: string | undefined,
  assignment: string,
  fwhmCm1?: number,
  evidenceType?: RamanEvidenceType,
];

function spectrum(
  materialId: string,
  sourceId: string,
  label: string,
  modes: readonly ModeInput[],
  conditions: RamanSpectrum["conditions"],
): RamanSpectrum {
  return {
    id: `${materialId}:curated-reference`,
    materialId,
    label,
    modes: modes.map(
      ([
        suffix,
        shift,
        uncertainty,
        symmetry,
        assignment,
        fwhm,
        evidenceType,
      ]) =>
        expandedMode(materialId, suffix, shift, sourceId, {
          uncertaintyCm1: uncertainty,
          symmetry,
          assignment,
          fwhmCm1: fwhm,
          evidenceType,
        }),
    ),
    conditions,
    evidenceType: "experimental",
    sourceIds: [sourceId],
  };
}

export const expandedScientificSpectra = [
  spectrum(
    ids.amorphousSilicon,
    "src-amorphous-silicon-lind-2011",
    "Hydrogenated amorphous silicon broad TO band",
    [
      [
        "to-480",
        480,
        10,
        undefined,
        "Broad transverse-optical band of the amorphous Si network",
        70,
      ],
    ],
    {
      sampleForm: "PECVD hydrogenated amorphous silicon thin film",
      crystallinity: "amorphous",
      notes:
        "The stored center is explicitly approximate and the broad width distinguishes this band from crystalline silicon.",
    },
  ),
  spectrum(
    ids.cristobalite,
    "src-cristobalite-rodgers-2003",
    "Alpha-cristobalite diagnostic Raman band",
    [["421", 421, 2, "A1", "Cristobalite framework vibration"]],
    {
      sampleForm: "cristobalite-bearing crystalline silica",
      notes:
        "The publication reports the dominant cristobalite band at 421 +/- 2 cm-1.",
    },
  ),
  spectrum(
    ids.coesite,
    "src-coesite-spray-2018",
    "Coesite room-temperature Raman fingerprint",
    [
      ["118", 118, 1, undefined, "Coesite lattice mode"],
      ["205", 205, 1, undefined, "Coesite lattice mode"],
      ["271", 271, 1, undefined, "Coesite lattice mode"],
      ["426", 426, 1, undefined, "Coesite framework vibration"],
      ["521", 521, 1, undefined, "Characteristic coesite framework vibration"],
    ],
    {
      temperatureK: 293,
      pressureGPa: 0,
      excitationWavelengthNm: 514.5,
      sampleForm: "coesite in shocked metaquartzite and synthetic reference",
    },
  ),
  spectrum(
    ids.stishovite,
    "src-stishovite-hemley-1986",
    "Synthetic stishovite first-order fundamentals",
    [
      ["b1g-231", 231, 1, "B1g", "First-order stishovite fundamental"],
      ["eg-589", 589, 1, "Eg", "First-order stishovite fundamental"],
      ["a1g-753", 753, 1, "A1g", "First-order stishovite fundamental"],
      ["b2g-967", 967, 1, "B2g", "First-order stishovite fundamental"],
    ],
    {
      sampleForm: "synthetic and natural stishovite",
      notes:
        "Well-resolved bands assigned for the ideal ordered rutile structure.",
    },
  ),
  spectrum(
    ids.corundum,
    "src-corundum-kadleikova-2001",
    "Center-region Raman spectrum of cryogenically aged synthetic sapphire",
    [
      ["eg-376", 376, 1, "Eg", "Corundum lattice phonon"],
      ["a1g-414", 414, 1, "A1g", "Corundum lattice phonon"],
      ["eg-428", 428, 1, "Eg", "Corundum lattice phonon"],
      ["eg-440", 440, 1, "Eg", "Corundum lattice phonon"],
      ["eg-573", 573, 1, "Eg", "Corundum lattice phonon"],
      ["a1g-642", 642, 1, "A1g", "Corundum lattice phonon"],
      ["eg-748", 748, 1, "Eg", "Corundum lattice phonon"],
    ],
    {
      excitationWavelengthNm: 632.8,
      temperatureK: 293,
      orientation: "(0001)-oriented single crystal",
      sampleForm:
        "center of a 36 mm diameter, 5 mm thick synthetic-sapphire cryostat window after two years at liquid-nitrogen temperature",
      notes:
        "Room-temperature micro-Raman measurement over 100-800 cm-1 with 632.8 nm excitation, an approximately 1 micrometer spot, and instrument resolution better than 1.3 cm-1. The source's off-center 724.6 cm-1 point-defect band and boundary fluorescence are specimen-position effects and are not included in this center-region spectrum.",
    },
  ),
  spectrum(
    ids.aluminumNitride,
    "src-aln-wang-2013",
    "Wurtzite AlN measured peaks and literature-compiled reference phonons",
    [
      [
        "e2-low",
        248.6,
        0.2,
        "E2(low)",
        "Literature-compiled low-frequency nonpolar optical phonon",
        undefined,
        "reference",
      ],
      ["a1-to", 611, 0.2, "A1(TO)", "Transverse optical phonon"],
      [
        "e2-high",
        657.4,
        0.2,
        "E2(high)",
        "High-frequency nonpolar optical phonon",
      ],
      [
        "e1-to",
        670.8,
        0.2,
        "E1(TO)",
        "Literature-compiled transverse optical phonon",
        undefined,
        "reference",
      ],
      [
        "a1-lo",
        890,
        0.2,
        "A1(LO)",
        "Literature-compiled longitudinal optical phonon",
        undefined,
        "reference",
      ],
      [
        "e1-lo",
        912,
        0.2,
        "E1(LO)",
        "Literature-compiled longitudinal optical phonon",
        undefined,
        "reference",
      ],
    ],
    {
      temperatureK: 293,
      sampleForm: "wurtzite AlN film",
      notes:
        "Wang et al. directly observed A1(TO) at 611 cm-1 and E2(high) at 657.4 cm-1 in the PLD film. E2(low), E1(TO), A1(LO), and E1(LO) are unstrained-AlN values compiled in the paper's literature table and are marked as reference evidence.",
    },
  ),
  spectrum(
    ids.zincOxide,
    "src-zno-millot-2010",
    "Wurtzite ZnO E2(high) reference phonon",
    [
      [
        "e2-high-437",
        437,
        1,
        "E2(high)",
        "Nonpolar oxygen-sublattice optical phonon",
      ],
    ],
    {
      temperatureK: 300,
      sampleForm: "bulk wurtzite ZnO single crystal",
      notes:
        "A conservative one-line reference avoids mixing defect-activated features with the bulk mode set.",
    },
  ),
  spectrum(
    ids.zincSulfideSphalerite,
    "src-zns-cheng-2009",
    "Zinc-blende ZnS first-order optical phonons",
    [
      ["to-274", 274, 1, "T2(TO)", "Zone-center transverse optical phonon"],
      ["lo-350", 350, 1, "T2(LO)", "Zone-center longitudinal optical phonon"],
    ],
    {
      temperatureK: 300,
      sampleForm: "zinc-blende ZnS reference material",
    },
  ),
  spectrum(
    ids.zincSulfideWurtzite,
    "src-zns-cheng-2009",
    "Wurtzite ZnS first-order optical phonons",
    [
      ["to-274", 274, 1, "A1/E1(TO)", "Transverse optical phonon"],
      ["lo-350", 350, 1, "A1/E1(LO)", "Longitudinal optical phonon"],
    ],
    {
      temperatureK: 300,
      sampleForm: "wurtzite ZnS reference material",
    },
  ),
  spectrum(
    ids.cuprite,
    "src-cuprite-chang-2023",
    "Operando Cu2O-nanostructure Raman features",
    [
      ["218", 218, 1, undefined, "Characteristic second-order cuprite feature"],
      ["t2g-527", 527, 1, "T2g", "Raman-active cuprite lattice vibration"],
      ["623", 623, 1, "T1u", "Experimentally observed cuprite feature"],
    ],
    {
      sampleForm:
        "Cu2O nanostructured electrocatalyst under operando CO2-reduction conditions",
      notes:
        "These state- and reaction-conditioned diagnostic features are not an unconstrained pristine-bulk Cu2O reference and are not all promoted to first-order fundamentals.",
    },
  ),
  spectrum(
    ids.tenorite,
    "src-tenorite-goldstein-1989",
    "Tenorite single-crystal Raman modes at 300 K",
    [
      ["ag-298", 298, 1, "Ag", "CuO Raman-active lattice vibration"],
      ["bg-345", 345, 1, "Bg", "CuO Raman-active lattice vibration"],
      ["bg-632", 632, 1, "Bg", "CuO Raman-active lattice vibration"],
    ],
    {
      temperatureK: 300,
      sampleForm: "single-crystal CuO",
    },
  ),
  spectrum(
    ids.betaGalliumOxide,
    "src-beta-ga2o3-kranert-2016",
    "Beta-Ga2O3 complete room-temperature Raman mode set",
    [
      ["ag1", 111, 0.5, "Ag(1)", "Beta-Ga2O3 Raman phonon"],
      ["bg1", 114.8, 0.5, "Bg(1)", "Beta-Ga2O3 Raman phonon"],
      ["bg2", 144.8, 0.5, "Bg(2)", "Beta-Ga2O3 Raman phonon"],
      ["ag2", 169.9, 0.5, "Ag(2)", "Beta-Ga2O3 Raman phonon"],
      ["ag3", 200.2, 0.5, "Ag(3)", "Beta-Ga2O3 Raman phonon"],
      ["ag4", 320, 0.5, "Ag(4)", "Beta-Ga2O3 Raman phonon"],
      ["ag5", 346.6, 0.5, "Ag(5)", "Beta-Ga2O3 Raman phonon"],
      ["bg3", 353.2, 0.5, "Bg(3)", "Beta-Ga2O3 Raman phonon"],
      ["ag6", 416.2, 0.5, "Ag(6)", "Beta-Ga2O3 Raman phonon"],
      ["ag7", 474.9, 0.5, "Ag(7)", "Beta-Ga2O3 Raman phonon"],
      ["bg4", 474.9, 0.5, "Bg(4)", "Coincident beta-Ga2O3 Raman phonon"],
      ["ag8", 630, 0.5, "Ag(8)", "Beta-Ga2O3 Raman phonon"],
      ["bg5", 652.3, 0.5, "Bg(5)", "Beta-Ga2O3 Raman phonon"],
      ["ag9", 658.3, 0.5, "Ag(9)", "Beta-Ga2O3 Raman phonon"],
      ["ag10", 766.7, 0.5, "Ag(10)", "Beta-Ga2O3 Raman phonon"],
    ],
    {
      temperatureK: 293,
      sampleForm: "oriented monoclinic beta-Ga2O3 single crystal",
      notes:
        "The two 474.9 cm-1 entries are distinct symmetry modes resolved at the same reported position.",
    },
  ),
  spectrum(
    ids.galliumNitride,
    "src-gan-xi-2019",
    "Wurtzite GaN first-order phonons",
    [
      ["e2-low", 143, 1, "E2(low)", "Low-frequency nonpolar optical phonon"],
      ["e1-to", 556, 1, "E1(TO)", "Transverse optical phonon"],
      ["e2-high", 568, 1, "E2(high)", "High-frequency nonpolar optical phonon"],
      ["a1-lo", 733, 1, "A1(LO)", "Longitudinal optical phonon"],
    ],
    {
      sampleForm: "wurtzite GaN nanowires and planar reference",
    },
  ),
  spectrum(
    ids.graphite,
    "src-graphite-nakamizo-1978",
    "Natural graphite intrinsic first-order band",
    [["g-1580", 1580, 2, "E2g", "Intrinsic in-plane graphite G phonon"]],
    {
      temperatureK: 293,
      sampleForm: "unground natural graphite single crystal",
      notes:
        "The disorder-induced bands produced by grinding are intentionally excluded.",
    },
  ),
  spectrum(
    ids.hematite,
    "src-iron-oxides-chamritski-2005",
    "Hematite symmetry-allowed Raman phonons",
    [
      ["a1g-225", 225, 1, "A1g", "Hematite lattice phonon"],
      ["eg-247", 247, 1, "Eg", "Hematite lattice phonon"],
      ["eg-293", 293, 1, "Eg", "Hematite lattice phonon"],
      ["eg-299", 299, 1, "Eg", "Hematite lattice phonon"],
      ["eg-412", 412, 1, "Eg", "Hematite lattice phonon"],
      ["a1g-498", 498, 1, "A1g", "Hematite lattice phonon"],
      ["eg-613", 613, 1, "Eg", "Hematite lattice phonon"],
    ],
    {
      temperatureK: 293,
      sampleForm: "phase-confirmed alpha-Fe2O3",
      notes:
        "The disorder-dependent high-wavenumber overtone is not included in the fundamental mode set.",
    },
  ),
  spectrum(
    ids.magnetite,
    "src-magnetite-shebanova-2003",
    "Natural magnetite polarized Raman modes",
    [
      ["t2g-193", 193, 1, "T2g", "Translation of the FeO4 unit"],
      ["eg-306", 306, 1, "Eg", "Symmetric oxygen vibration"],
      ["t2g-538", 538, 1, "T2g", "Asymmetric Fe-O stretching"],
      ["a1g-668", 668, 1, "A1g", "Symmetric tetrahedral Fe-O stretching"],
    ],
    {
      temperatureK: 293,
      sampleForm: "oriented natural magnetite single crystal",
    },
  ),
  spectrum(
    ids.pyrolusite,
    "src-pyrolusite-villacorta-2019",
    "Pyrolusite low-power Raman modes",
    [
      ["eg-537", 537, 1, "Eg", "Oxygen vibration along the tetragonal axis"],
      [
        "a1g-667",
        667,
        1,
        "A1g",
        "Oxygen vibration parallel to the tetragonal basal plane",
      ],
    ],
    {
      sampleForm: "rutile-type beta-MnO2",
      notes:
        "Low-power reference positions are used because manganese oxides can transform under laser heating.",
    },
  ),
  spectrum(
    ids.hausmannite,
    "src-hausmannite-dubey-2015",
    "Hausmannite Raman-active bands",
    [
      ["289", 289, 1, undefined, "Hausmannite lattice vibration"],
      ["315", 315, 1, "T2g", "Hausmannite spinel lattice vibration"],
      ["370", 370, 1, "Eg", "Hausmannite spinel lattice vibration"],
      ["477", 477, 1, undefined, "Hausmannite Mn-O vibration"],
      ["660", 660, 1, "A1g", "Symmetric Mn-O stretching vibration"],
    ],
    {
      sampleForm: "phase-confirmed hausmannite Mn3O4",
    },
  ),
  spectrum(
    ids.troilite,
    "src-troilite-zhou-2019",
    "Troilite FeS room-temperature phonons",
    [
      ["b1g-218", 218, 1, "B1g", "In-plane opposite vibration of Fe and S"],
      ["eg-285", 285, 1, "Eg", "Out-of-plane opposite vibration of Fe and S"],
    ],
    {
      temperatureK: 283,
      sampleForm: "phase-confirmed ultrathin troilite FeS nanosheets",
      notes:
        "Reference positions are taken before the reported thermally driven phase change.",
    },
  ),
  spectrum(
    ids.mackinawite,
    "src-mackinawite-bourdoiseau-2008",
    "Fresh nanocrystalline mackinawite Raman bands",
    [
      ["208", 208, 1, undefined, "Mackinawite Fe-S lattice vibration"],
      ["282", 282, 1, undefined, "Mackinawite Fe-S lattice vibration"],
    ],
    {
      temperatureK: 293,
      sampleForm: "fresh nanocrystalline precipitate in aqueous suspension",
      notes:
        "The two sharp bands were measured immediately after precipitation to limit drying and oxidation artifacts.",
    },
  ),
  spectrum(
    ids.alphaNickelSulfide,
    "src-nis-labossiere-1998",
    "Alpha-NiS diagnostic Raman band",
    [
      [
        "diagnostic-238",
        238,
        1,
        undefined,
        "Diagnostic alpha-NiS polymorph band",
      ],
    ],
    {
      temperatureK: 293,
      sampleForm: "stoichiometric alpha-NiS",
      notes:
        "The source reports this band shifted from 246 cm-1 in beta-NiS to 238 cm-1 in alpha-NiS.",
    },
  ),
  spectrum(
    ids.betaNickelSulfide,
    "src-nis-labossiere-1998",
    "Beta-NiS diagnostic Raman band",
    [
      [
        "diagnostic-246",
        246,
        1,
        undefined,
        "Diagnostic beta-NiS polymorph band",
      ],
    ],
    {
      temperatureK: 293,
      sampleForm: "stoichiometric beta-NiS",
      notes:
        "The diagnostic band is retained separately so the two NiS polymorphs are not collapsed into a formula-only record.",
    },
  ),
] satisfies readonly RamanSpectrum[];
