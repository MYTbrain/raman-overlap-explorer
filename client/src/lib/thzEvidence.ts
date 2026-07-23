import type {
  EvidenceSource,
  RamanEvidenceType,
  RamanMeasurementConditions,
} from "./comparisonEngine";
import { legacyCuratedProperties } from "./thzPropertiesLegacy";
import { magneticCuratedProperties } from "./thzPropertiesMagnetic";
import { semiconductorCuratedProperties } from "./thzPropertiesSemiconductor";

export const THZ_EVIDENCE_CURATION_DATE = "2026-07-22";
export const THZ_EVIDENCE_VERSION = "2026-07-22.thz1";

const sourceDefaults = {
  retrievedAt: THZ_EVIDENCE_CURATION_DATE,
  curationDate: THZ_EVIDENCE_CURATION_DATE,
  corpusVersion: THZ_EVIDENCE_VERSION,
  license: "Publisher or database access terms apply",
  redistributionNotes:
    "Only bibliographic metadata and compact reported measurements are transcribed; no article text, figures, or complete spectra are redistributed.",
} as const;

type CitationMetadata = Pick<EvidenceSource, "title" | "authors">;

/**
 * Citation-grade metadata for every publication used by an active curated
 * electrodynamic record. Titles and author lists are transcribed from the
 * primary-source bibliographies in docs/research rather than inferred from
 * the compact property summaries.
 */
const activePropertyCitationMetadata: Readonly<
  Record<string, CitationMetadata>
> = {
  "src-bi2o3-alpha-ir": {
    title: "Transverse optic modes in monoclinic α-Bi2O3",
    authors: ["A. B. Kuzmenko", "E. A. Tishchenko", "V. G. Orlov"],
  },
  "src-bivo4-thz": {
    title:
      "Ultrafast carrier dynamics in BiVO4 thin film photoanode material: interplay between free carriers, trapped carriers and low-frequency lattice vibrations",
    authors: [
      "K. T. Butler",
      "B. J. Dringoli",
      "L. Zhou",
      "P. M. Rao",
      "A. Walsh",
      "L. V. Titova",
    ],
  },
  "src-bifeo3-thz-spin": {
    title:
      "Long-wavelength magnetic and magnetoelectric excitations in the ferroelectric antiferromagnet BiFeO3",
    authors: [
      "D. Talbayev",
      "S. A. Trugman",
      "S. Lee",
      "H. T. Yi",
      "S.-W. Cheong",
      "A. J. Taylor",
    ],
  },
  "src-bifeo3-thz-broadband": {
    title:
      "Optical properties of BiFeO3 ceramics in the frequency range 0.3–30.0 THz",
    authors: [
      "G. A. Komandin",
      "V. I. Torgashev",
      "A. A. Volkov",
      "O. E. Porodinkov",
      "I. E. Spektor",
      "A. A. Bush",
    ],
  },
  "src-bichalcogenide-thz": {
    title:
      "Comprehensive analysis of Terahertz frequency response of Bi2Se3 and Bi2Te3 single crystals using Terahertz time-domain spectroscopy",
    authors: [
      "P. Sharma",
      "M. Kumar",
      "V. P. S. Awana",
      "A. Singh",
      "H. Gohil",
      "S. S. Prabhu",
    ],
  },
  "src-bi2se3-thz-film": {
    title:
      "Probing the Topological Surface State in Bi2Se3 Thin Films Using Temperature-Dependent Terahertz Spectroscopy",
    authors: [
      "V. S. Kamboj",
      "A. Singh",
      "T. Ferrus",
      "H. E. Beere",
      "L. B. Duffy",
      "T. Hesjedal",
      "C. H. W. Barnes",
      "D. A. Ritchie",
    ],
  },
  "src-bi2te3-thz-film": {
    title:
      "Study of the Surface and Bulk States of Bi2Te3 Topological Insulators Using Terahertz Time-Domain Spectroscopy",
    authors: [
      "L. Ding",
      "M. Wu",
      "S. Zhou",
      "L. Zhu",
      "H. Wen",
      "X. Cheng",
      "W. Xu",
    ],
  },
  "src-mgco3-pressure-ir": {
    title: "An infrared study of MgCO3 at high pressure",
    authors: ["A. Grzechnik", "P. Simon", "P. Gillet", "P. McMillan"],
  },
  "src-epsomite-thz": {
    title:
      "In Situ Observation of the Structure of Crystallizing Magnesium Sulfate Heptahydrate Solutions with Terahertz Transmission Spectroscopy",
    authors: [
      "Q. Li",
      "J. Kölbel",
      "M. P. Davis",
      "T. M. Korter",
      "A. D. Bond",
      "T. Threlfall",
      "J. A. Zeitler",
    ],
  },
  "src-forsterite-thz": {
    title:
      "Far-infrared continuum absorption of forsterite and enstatite at low temperatures",
    authors: ["H. Mutschke", "P. Mohr"],
  },
  "src-mgal2o4-thz": {
    title:
      "Infrared properties of single crystal MgAl2O4, a substrate for high-temperature superconducting films",
    authors: [
      "T. R. Yang",
      "H. E. Horng",
      "H. C. Yang",
      "L. J. Jang",
      "W. N. Kang",
      "S. S. Yom",
    ],
  },
  "src-mgtio3-fir": {
    title: "Far infrared reflection spectrum and IR-active modes of MgTiO3",
    authors: [
      "C.-H. Wang",
      "X.-J. Kuang",
      "X.-P. Jing",
      "J. Lu",
      "X. Lü",
      "J. Shao",
    ],
  },
  "src-mgo-thz-low": {
    title:
      "Time-domain terahertz spectroscopy of (100) MgO and (100) LaAlO3 substrates",
    authors: ["Y. Hu", "C.-L. Zhang", "J.-L. Shen", "X. C. Zhang"],
  },
  "src-mgo-thz-wide": {
    title: "Terahertz dielectric properties of single-crystal MgO",
    authors: [
      "G. Ren",
      "H. Zhao",
      "J. Zhang",
      "Z. Tian",
      "J. Gu",
      "C. Ouyang",
      "J. Han",
      "W. Zhang",
    ],
  },
  "src-thz-cross-material-1990": {
    title:
      "Far-infrared time-domain spectroscopy with terahertz beams of dielectrics and semiconductors",
    authors: ["D. Grischkowsky", "S. Keiding", "M. van Exter", "Ch. Fattinger"],
  },
  "src-thz-si-high-resistivity": {
    title:
      "Terahertz time-domain spectroscopy characterization of the far-infrared absorption and index of refraction of high-resistivity, float-zone silicon",
    authors: ["J. Dai", "J. Zhang", "W. Zhang", "D. Grischkowsky"],
  },
  "src-thz-si-doped": {
    title:
      "Temperature dependence of optical and electronic properties of moderately doped silicon at terahertz frequencies",
    authors: ["S. Nashima", "O. Morikawa", "K. Takata", "M. Hangyo"],
  },
  "src-thz-amorphous-si": {
    title:
      "Disorder-specific Carrier Localization in Poly-Si and a-Si:H Thin Films Probed by Ultrafast Time-resolved Terahertz Spectroscopy",
    authors: ["H. J. Shin", "J. Jang", "J.-H. Son"],
  },
  "src-thz-quartz-low-temperature": {
    title:
      "Low-temperature infrared dielectric function of hyperbolic alpha-quartz",
    authors: ["C. J. Winta", "M. Wolf", "A. Paarmann"],
  },
  "src-thz-silica-polymorphs": {
    title: "Low temperature far infrared spectra of SiO2 polymorphs",
    authors: [
      "J. N. Plendl",
      "L. C. Mansur",
      "A. Hadni",
      "F. Brehat",
      "P. Henry",
      "G. Morlot",
      "F. Naudin",
      "P. Strimer",
    ],
  },
  "src-thz-silica-high-pressure": {
    title:
      "High-pressure infrared spectra of alpha-quartz, coesite, stishovite and silica glass",
    authors: ["Q. Williams", "R. J. Hemley", "M. B. Kruger", "R. Jeanloz"],
  },
  "src-thz-sapphire-ir": {
    title: "Infrared dielectric anisotropy and phonon modes of sapphire",
    authors: ["M. Schubert", "T. E. Tiwald", "C. M. Herzinger"],
  },
  "src-thz-aln": {
    title:
      "Optical properties of aluminum nitride single crystals in the THz region",
    authors: [
      "A. Majkić",
      "U. Puc",
      "A. Franke",
      "R. Kirste",
      "R. Collazo",
      "Z. Sitar",
      "M. Zgonik",
    ],
  },
  "src-thz-zno-high-resistivity": {
    title:
      "Terahertz dielectric properties of high-resistivity single-crystal ZnO",
    authors: ["A. K. Azad", "J. Han", "W. Zhang"],
  },
  "src-thz-zno-doped": {
    title:
      "Terahertz dielectric response and optical conductivity of n-type single-crystal ZnO epilayers grown by metalorganic chemical vapor deposition",
    authors: [
      "X. H. Zhang",
      "H. C. Guo",
      "A. M. Yong",
      "J. Ye",
      "S. T. Tan",
      "X. W. Sun",
    ],
  },
  "src-thz-zns": {
    title:
      "Far-infrared optical and dielectric response of ZnS measured by terahertz time-domain spectroscopy",
    authors: ["L. Thamizhmani", "A. K. Azad", "J. Dai", "W. Zhang"],
  },
  "src-thz-hydrogen-cia": {
    title: "Far infrared absorption in normal H2 from 77 to 298 K",
    authors: ["P. Dore", "L. Nencini", "G. Birnbaum"],
  },
  "src-thz-diamond": {
    title:
      "Doomed Couple of Diamond with Terahertz Frequency: Hyperfine Quality Discrimination and Complex Dielectric Responses of Diamond in the Terahertz Waveband",
    authors: [
      "Y. Zheng",
      "R. Zhang",
      "X. Chen",
      "P. Hing",
      "J. Liu",
      "J. Wei",
      "J. Wang",
      "C. Li",
      "H. Ye",
    ],
  },
  "src-thz-graphite": {
    title:
      "Terahertz plasmonic properties of highly oriented pyrolytic graphite",
    authors: [
      "T. D. Nguyen",
      "S. Liu",
      "G. Kumar",
      "A. Nahata",
      "Z. V. Vardeny",
    ],
  },
  "src-thz-cuprite": {
    title:
      "Dielectric and Lattice Vibrational Spectra of Cu2O Hollow Spheres in the Range of 1–10 THz",
    authors: [
      "Y.-P. Yang",
      "W.-Z. Wang",
      "Z.-W. Zhang",
      "L.-L. Zhang",
      "C.-L. Zhang",
    ],
  },
  "src-thz-cuo": {
    title:
      "Electromagnon excitation in cupric oxide measured by Fabry–Pérot enhanced terahertz Mueller matrix ellipsometry",
    authors: ["S. Knight", "S. Prabhakaran", "C. Binek", "M. Schubert"],
  },
  "src-thz-cuo-pressure": {
    title: "Stabilizing electromagnons in CuO under pressure",
    authors: [
      "M. Verseils",
      "P. Hemme",
      "D. Bounoua",
      "R. Cervasio",
      "J.-B. Brubach",
      "S. Houver",
      "Y. Gallais",
      "A. Sacuto",
      "D. Colson",
      "T. Iijima",
      "M. Mochizuki",
      "P. Roy",
      "M. Cazayous",
    ],
  },
  "src-thz-beta-ga2o3": {
    title:
      "Anisotropy, phonon modes, and free charge carrier parameters in monoclinic beta-gallium oxide single crystals",
    authors: [
      "M. Schubert",
      "R. Korlacki",
      "S. Knight",
      "T. Hofmann",
      "S. Schöche",
      "V. Darakchieva",
      "E. Janzén",
      "B. Monemar",
      "D. Gogova",
      "Q.-T. Thieu",
      "R. Togashi",
      "H. Murakami",
      "Y. Kumagai",
      "K. Goto",
      "A. Kuramata",
      "S. Yamakoshi",
      "M. Higashiwaki",
    ],
  },
  "src-thz-gan": {
    title:
      "Dielectric response of wurtzite gallium nitride in the terahertz frequency range",
    authors: [
      "M. T. Hibberd",
      "V. Frey",
      "B. F. Spencer",
      "P. W. Mitchell",
      "P. Dawson",
      "M. J. Kappers",
      "R. A. Oliver",
      "C. J. Humphreys",
      "D. M. Graham",
    ],
  },
  "src-thz-hematite-afmr": {
    title:
      "High-Resolution Terahertz Optical Absorption Study of the Antiferromagnetic Resonance Transition in Hematite (α-Fe2O3)",
    authors: [
      "S. G. Chou",
      "P. E. Stutzman",
      "S. Wang",
      "E. J. Garboczi",
      "W. F. Egelhoff",
      "D. F. Plusquellic",
    ],
  },
  "src-thz-hematite-high-temperature": {
    title: "Antiferromagnetic resonance in α-Fe2O3 up to its Néel temperature",
    authors: ["M. Białek", "J. Zhang", "H. Yu", "J.-P. Ansermet"],
  },
  "src-thz-magnetite": {
    title: "Terahertz conductivity at the Verwey transition in magnetite",
    authors: [
      "A. Pimenov",
      "S. Tachos",
      "T. Rudolf",
      "A. Loidl",
      "D. Schrupp",
      "M. Sing",
      "R. Claessen",
      "V. A. M. Brabers",
    ],
  },
  "src-magnetite-ir": {
    title: "Infrared and Raman studies of the Verwey transition in magnetite",
    authors: [
      "L. V. Gasparov",
      "D. B. Tanner",
      "D. B. Romero",
      "H. D. Drew",
      "H. Berger",
      "G. Margaritondo",
      "L. Forró",
    ],
  },
  "src-pyrolusite-spin-lattice": {
    title: "Polarized Raman scattering in helimagnetic β-MnO2",
    authors: ["X. L. Yu", "J. Chen", "S. X. Wu", "Y. J. Liu", "S. W. Li"],
  },
  "src-hausmannite-magnetodielectric": {
    title: "Magnetodielectric coupling in Mn3O4",
    authors: [
      "R. Tackett",
      "G. Lawes",
      "B. C. Melot",
      "M. Grossman",
      "E. S. Toberer",
      "R. Seshadri",
    ],
  },
  "src-troilite-pressure-ir": {
    title:
      "Optical response of FeS due to metal-insulator transition at pressure",
    authors: ["L. Chen", "M. Matsunami", "T. Nanba", "H. Kobayashi"],
  },
  "src-troilite-magnetoelectric": {
    title: "Unveiling the Room-Temperature Magnetoelectricity of Troilite FeS",
    authors: ["F. Ricci", "E. Bousquet"],
  },
  "src-mackinawite-transport": {
    title:
      "Evidence for non-metallic behaviour in tetragonal FeS (mackinawite)",
    authors: [
      "S. J. Denholme",
      "S. Demura",
      "H. Okazaki",
      "H. Hara",
      "K. Deguchi",
      "M. Fujioka",
      "T. Ozaki",
      "T. Yamaguchi",
      "H. Takeya",
      "Y. Takano",
    ],
  },
  "src-alpha-nis-optical": {
    title: "Optical study of the metal–nonmetal transition in Ni1−δS",
    authors: [
      "H. Okamura",
      "J. Naitoh",
      "T. Nanba",
      "M. Matoba",
      "M. Nishioka",
      "S. Anzai",
      "I. Shimoyama",
      "K. Fukui",
      "H. Miura",
      "H. Nakagawa",
      "K. Nakagawa",
      "T. Kinoshita",
    ],
  },
  "src-beta-nis-nanorod-ir": {
    title:
      "Large-scale synthesis of nickel sulfide micro/nanorods via a hydrothermal process",
    authors: [
      "P.-F. Yin",
      "X.-Y. Han",
      "C. Zhou",
      "C.-H. Xia",
      "C.-L. Hu",
      "L.-L. Sun",
    ],
  },
};

function primarySource(
  id: string,
  title: string,
  publicationYear: number,
  doi: string,
): EvidenceSource {
  const citationMetadata = activePropertyCitationMetadata[id];
  return {
    id,
    title: citationMetadata?.title ?? title,
    authors: citationMetadata?.authors,
    publicationYear,
    doi,
    permanentUrl: `https://doi.org/${doi}`,
    kind: "publication",
    ...sourceDefaults,
  };
}

export const thzEvidenceSources: readonly EvidenceSource[] = [
  primarySource(
    "src-bi2o3-alpha-ri",
    "Infrared and Raman spectral studies and normal modes of alpha-Bi2O3",
    1994,
    "10.1016/0022-2860(94)08160-3",
  ),
  primarySource(
    "src-bi2o3-alpha-ir",
    "Transverse optic modes in monoclinic alpha-Bi2O3",
    1996,
    "10.1088/0953-8984/8/34/010",
  ),
  primarySource(
    "src-bi2o3-alpha-beta-nanowire",
    "Polymorph-tuned synthesis and polarized Raman microscopy of alpha- and beta-Bi2O3 nanowires",
    2011,
    "10.1002/chem.201001684",
  ),
  primarySource(
    "src-bi2o3-gamma-nano",
    "Raman response of stabilized gamma-Bi2O3 nanoparticles",
    2020,
    "10.3390/nano10061023",
  ),
  primarySource(
    "src-bivo4-ri",
    "Raman and infrared spectroscopy of BiVO4 polymorphs",
    2006,
    "10.1002/jrs.1499",
  ),
  primarySource(
    "src-bivo4-thz",
    "Ultrafast optical-pump terahertz-probe study of monoclinic BiVO4",
    2016,
    "10.1039/C6TA07177E",
  ),
  primarySource(
    "src-bifeo3-raman",
    "Temperature-dependent polarized Raman study of bulk and thin-film BiFeO3",
    2010,
    "10.1103/PhysRevB.81.064110",
  ),
  primarySource(
    "src-bifeo3-thz-spin",
    "Terahertz spectroscopy of spin-wave and electromagnon response in BiFeO3",
    2011,
    "10.1103/PhysRevB.83.094403",
  ),
  primarySource(
    "src-bifeo3-thz-broadband",
    "Broadband terahertz spectroscopy of BiFeO3 ceramics",
    2010,
    "10.1134/S1063783410040104",
  ),
  primarySource(
    "src-bi2s3-bulk-qd",
    "Bulk and quantum-dot Bi2S3 Raman study",
    2014,
    "10.1021/jp509636n",
  ),
  primarySource(
    "src-bichalcogenide-ri",
    "Raman and far-infrared investigation of Bi2Te3 and Bi2Se3",
    1977,
    "10.1002/pssb.2220840226",
  ),
  primarySource(
    "src-bichalcogenide-thz",
    "Terahertz time-domain dielectric study of Bi2Te3 and Bi2Se3 single crystals",
    2021,
    "10.1016/j.mseb.2021.115355",
  ),
  primarySource(
    "src-bi2se3-thz-film",
    "Temperature-dependent terahertz response of a 23-quintuple-layer Bi2Se3 film",
    2017,
    "10.1021/acsphotonics.7b00492",
  ),
  primarySource(
    "src-bi2se3-thz-nanoplate",
    "Temperature-dependent coherent phonons in Bi2Se3 nanoplatelets",
    2026,
    "10.1021/acs.jpcc.6c00732",
  ),
  primarySource(
    "src-bi2te3-thz-film",
    "Temperature-dependent terahertz response of 10 and 20 nm Bi2Te3 films",
    2023,
    "10.1002/pssr.202300008",
  ),
  primarySource(
    "src-mgco3-raman",
    "Raman spectrum of magnesite",
    1956,
    "10.1007/BF03052736",
  ),
  primarySource(
    "src-mgco3-pressure-ir",
    "Pressure-dependent infrared study of magnesite",
    1999,
    "10.1016/S0921-4526(98)00437-2",
  ),
  primarySource(
    "src-epsomite-raman",
    "Raman characterization of magnesium-sulfate hydrates",
    2006,
    "10.1016/j.gca.2006.05.022",
  ),
  primarySource(
    "src-epsomite-thz",
    "Temperature-dependent and in-situ terahertz spectroscopy of magnesium-sulfate hydrate crystallization",
    2022,
    "10.1021/acs.cgd.2c00352",
  ),
  {
    id: "src-forsterite-raman",
    title: "Structural distortions and vibrational modes in Mg2SiO4",
    publicationYear: 1990,
    permanentUrl: "https://msaweb.org/AmMin/AM75/AM75_109.pdf",
    kind: "publication",
    ...sourceDefaults,
  },
  primarySource(
    "src-forsterite-thz",
    "Low-temperature far-infrared forsterite transmission",
    2019,
    "10.1051/0004-6361/201834805",
  ),
  primarySource(
    "src-mgal2o4-ri",
    "Lattice vibrations of MgAl2O4 spinel",
    1973,
    "10.1016/0022-3697(73)90058-9",
  ),
  primarySource(
    "src-mgal2o4-thz",
    "Low-temperature far-infrared transmission of MgAl2O4 single crystal",
    1994,
    "10.1016/0921-4534(94)91947-X",
  ),
  primarySource(
    "src-mgtio3-raman",
    "Vibrational and pressure-temperature behavior of geikielite MgTiO3",
    2008,
    "10.2138/am.2008.2490",
  ),
  primarySource(
    "src-mgtio3-fir",
    "Far-infrared reflectance and lattice dynamics of MgTiO3",
    2008,
    "10.1063/1.2903913",
  ),
  primarySource(
    "src-mgwo4-raman",
    "High-pressure Raman spectroscopy and lattice dynamics of scintillating MgWO4",
    2011,
    "10.1103/PhysRevB.83.214112",
  ),
  primarySource(
    "src-mgwo4-phase-2026",
    "Processing-dependent tetragonal and monoclinic MgWO4",
    2026,
    "10.1039/D6MR00044D",
  ),
  primarySource(
    "src-mgo-raman-surface",
    "Systematic Raman study of MgO nanoparticles and surface hydroxyl contributions",
    2023,
    "10.1039/D3RA04492K",
  ),
  primarySource(
    "src-mgo-thz-low",
    "Terahertz time-domain optical constants of (100) MgO",
    2004,
    "10.7498/aps.53.1772",
  ),
  primarySource(
    "src-mgo-thz-wide",
    "Complex optical constants of MgO from 0.5 to 9.5 THz",
    2017,
    "10.3788/IRLA201746.0825001",
  ),

  primarySource(
    "src-thz-si-high-resistivity",
    "Terahertz time-domain spectroscopy characterization of the far-infrared absorption and index of refraction of high-resistivity, float-zone silicon",
    2004,
    "10.1364/JOSAB.21.001379",
  ),
  primarySource(
    "src-thz-si-doped",
    "Temperature dependence of optical and electronic properties of moderately doped silicon at terahertz frequencies",
    2001,
    "10.1063/1.1376673",
  ),
  primarySource(
    "src-thz-amorphous-si",
    "Disorder-specific carrier localization in poly-Si and a-Si:H thin films probed by ultrafast time-resolved terahertz spectroscopy",
    2026,
    "10.3807/COPP.2026.10.2.223",
  ),
  primarySource(
    "src-thz-quartz-low-temperature",
    "Low-temperature infrared dielectric function of hyperbolic alpha-quartz",
    2019,
    "10.1103/PhysRevB.99.144308",
  ),
  primarySource(
    "src-thz-silica-polymorphs",
    "Low temperature far infrared spectra of SiO2 polymorphs",
    1967,
    "10.1016/0022-3697(67)90290-9",
  ),
  primarySource(
    "src-thz-silica-high-pressure",
    "High-pressure infrared spectra of alpha-quartz, coesite, stishovite and silica glass",
    1993,
    "10.1029/93JB02171",
  ),
  primarySource(
    "src-thz-sapphire-ir",
    "Infrared dielectric anisotropy and phonon modes of sapphire",
    2000,
    "10.1103/PhysRevB.61.8187",
  ),
  primarySource(
    "src-thz-cross-material-1990",
    "Far-infrared time-domain spectroscopy with terahertz beams of dielectrics and semiconductors",
    1990,
    "10.1364/JOSAB.7.002006",
  ),
  primarySource(
    "src-thz-aln",
    "Optical properties of aluminum nitride single crystals in the THz region",
    2015,
    "10.1364/OME.5.002106",
  ),
  primarySource(
    "src-thz-zno-high-resistivity",
    "Terahertz dielectric properties of high-resistivity single-crystal ZnO",
    2006,
    "10.1063/1.2164903",
  ),
  primarySource(
    "src-thz-zno-doped",
    "Terahertz dielectric response and optical conductivity of n-type single-crystal ZnO epilayers grown by metalorganic chemical vapor deposition",
    2010,
    "10.1063/1.3294650",
  ),
  primarySource(
    "src-thz-zns",
    "Far-infrared optical and dielectric response of ZnS measured by terahertz time-domain spectroscopy",
    2005,
    "10.1063/1.1896451",
  ),
  primarySource(
    "src-thz-hydrogen-cia",
    "Far infrared absorption in normal H2 from 77 to 298 K",
    1983,
    "10.1016/0022-4073(83)90062-6",
  ),
  primarySource(
    "src-thz-diamond",
    "Doomed couple of diamond with terahertz frequency: hyperfine quality discrimination and complex dielectric responses of diamond in the terahertz waveband",
    2020,
    "10.1021/acsaelm.0c00216",
  ),
  primarySource(
    "src-thz-graphite",
    "Terahertz plasmonic properties of highly oriented pyrolytic graphite",
    2013,
    "10.1063/1.4803548",
  ),
  primarySource(
    "src-thz-cuprite",
    "Dielectric and lattice vibrational spectra of Cu2O hollow spheres in the range of 1-10 THz",
    2011,
    "10.1021/jp1114256",
  ),
  primarySource(
    "src-thz-cuo",
    "Electromagnon excitation in cupric oxide measured by Fabry-Perot enhanced terahertz Mueller matrix ellipsometry",
    2019,
    "10.1038/s41598-018-37639-8",
  ),
  primarySource(
    "src-thz-cuo-pressure",
    "Stabilizing electromagnons in CuO under pressure",
    2023,
    "10.1038/s41535-023-00542-1",
  ),
  primarySource(
    "src-thz-beta-ga2o3",
    "Anisotropy, phonon modes, and free charge carrier parameters in monoclinic beta-gallium oxide single crystals",
    2016,
    "10.1103/PhysRevB.93.125209",
  ),
  primarySource(
    "src-thz-gan",
    "Dielectric response of wurtzite gallium nitride in the terahertz frequency range",
    2016,
    "10.1016/j.ssc.2016.08.017",
  ),

  primarySource(
    "src-thz-hematite-afmr",
    "High-resolution terahertz optical absorption study of the antiferromagnetic resonance transition in hematite (alpha-Fe2O3)",
    2012,
    "10.1021/jp3036567",
  ),
  primarySource(
    "src-thz-hematite-high-temperature",
    "Antiferromagnetic resonance in alpha-Fe2O3 up to its Neel temperature",
    2022,
    "10.1063/5.0094868",
  ),
  primarySource(
    "src-thz-magnetite",
    "Terahertz conductivity at the Verwey transition in magnetite",
    2005,
    "10.1103/PhysRevB.72.035131",
  ),
  primarySource(
    "src-magnetite-ir",
    "Infrared and Raman studies of the Verwey transition in magnetite",
    2000,
    "10.1103/PhysRevB.62.7939",
  ),
  primarySource(
    "src-pyrolusite-spin-lattice",
    "Polarized Raman scattering in helimagnetic beta-MnO2",
    2008,
    "10.1002/jrs.2017",
  ),
  primarySource(
    "src-hausmannite-magnetodielectric",
    "Magnetodielectric coupling in Mn3O4",
    2007,
    "10.1103/PhysRevB.76.024409",
  ),
  primarySource(
    "src-troilite-pressure-ir",
    "Optical response of FeS due to metal-insulator transition at pressure",
    2006,
    "10.1016/j.physb.2006.01.532",
  ),
  primarySource(
    "src-troilite-magnetoelectric",
    "Unveiling the room-temperature magnetoelectricity of troilite FeS",
    2016,
    "10.1103/PhysRevLett.116.227601",
  ),
  primarySource(
    "src-mackinawite-transport",
    "Evidence for non-metallic behaviour in tetragonal FeS (mackinawite)",
    2014,
    "10.1016/j.matchemphys.2014.04.005",
  ),
  primarySource(
    "src-alpha-nis-optical",
    "Optical study of the metal-nonmetal transition in Ni1-deltaS",
    1999,
    "10.1016/S0038-1098(99)00277-X",
  ),
  primarySource(
    "src-beta-nis-nanorod-ir",
    "Large-scale synthesis of nickel sulfide micro/nanorods via a hydrothermal process",
    2015,
    "10.1007/s12613-015-1132-9",
  ),
];

export interface LegacyMaterialEvidence {
  readonly materialId: string;
  readonly identitySourceIds: readonly string[];
  readonly phaseSourceIds: readonly string[];
  readonly ramanSourceIds: readonly string[];
  readonly modeSourceId: string;
  readonly spectrumLabel: string;
  readonly evidenceType: RamanEvidenceType;
  readonly conditions?: RamanMeasurementConditions;
}

export const legacyMaterialEvidence: readonly LegacyMaterialEvidence[] = [
  {
    materialId: "bi-alpha-bi2o3",
    identitySourceIds: ["src-bi2o3-alpha-ri"],
    phaseSourceIds: ["src-bi2o3-alpha-ri", "src-bi2o3-alpha-ir"],
    ramanSourceIds: ["src-bi2o3-alpha-ri"],
    modeSourceId: "src-bi2o3-alpha-ri",
    spectrumLabel:
      "Rounded alpha-Bi2O3 subset; full 300/85 K table reconciliation pending",
    evidenceType: "reference",
    conditions: {
      temperatureK: 300,
      sampleForm: "monoclinic crystal",
      notes:
        "The source reports both Ag and Bg families; this retained subset remains explicitly provisional.",
    },
  },
  {
    materialId: "bi-beta-bi2o3",
    identitySourceIds: ["src-bi2o3-alpha-beta-nanowire"],
    phaseSourceIds: ["src-bi2o3-alpha-beta-nanowire"],
    ramanSourceIds: ["src-bi2o3-alpha-beta-nanowire"],
    modeSourceId: "src-bi2o3-alpha-beta-nanowire",
    spectrumLabel: "Phase-specific beta-Bi2O3 nanowire subset",
    evidenceType: "reference",
    conditions: {
      sampleForm: "single nanowire",
      orientation: "polarized micro-Raman",
      notes:
        "The current two-mode subset is not a complete canonical spectrum.",
    },
  },
  {
    materialId: "bi-gamma-bi2o3",
    identitySourceIds: ["src-bi2o3-gamma-nano"],
    phaseSourceIds: ["src-bi2o3-gamma-nano"],
    ramanSourceIds: ["src-bi2o3-gamma-nano"],
    modeSourceId: "src-bi2o3-gamma-nano",
    spectrumLabel: "Stabilized gamma-Bi2O3 nanoparticle Raman spectrum",
    evidenceType: "experimental",
    conditions: {
      sampleForm: "stabilized nanoparticles",
      notes:
        "Reported assigned and explicitly unassigned lines are retained separately.",
    },
  },
  {
    materialId: "bi-bivo4",
    identitySourceIds: ["src-bivo4-ri"],
    phaseSourceIds: ["src-bivo4-ri"],
    ramanSourceIds: ["src-bivo4-ri"],
    modeSourceId: "src-bivo4-ri",
    spectrumLabel: "Rounded monoclinic BiVO4 phase-specific Raman subset",
    evidenceType: "reference",
    conditions: {
      sampleForm: "phase-resolved BiVO4 specimen",
      notes: "Exact table transcription remains a documented curation task.",
    },
  },
  {
    materialId: "bi-bifeo3",
    identitySourceIds: ["src-bifeo3-raman"],
    phaseSourceIds: ["src-bifeo3-raman"],
    ramanSourceIds: ["src-bifeo3-raman"],
    modeSourceId: "src-bifeo3-raman",
    spectrumLabel: "Rhombohedral BiFeO3 Raman subset",
    evidenceType: "reference",
    conditions: {
      sampleForm: "bulk and thin-film comparison",
      notes:
        "The source resolves temperature and specimen dependence; the displayed subset remains conservative.",
    },
  },
  {
    materialId: "bi-bi2s3",
    identitySourceIds: ["src-bi2s3-bulk-qd"],
    phaseSourceIds: ["src-bi2s3-bulk-qd"],
    ramanSourceIds: ["src-bi2s3-bulk-qd"],
    modeSourceId: "src-bi2s3-bulk-qd",
    spectrumLabel: "Bulk and quantum-dot Bi2S3 common Raman modes",
    evidenceType: "experimental",
    conditions: {
      sampleForm: "bulk and quantum-dot specimens",
      notes:
        "A separate 17-mode nanostructure spectrum is not merged into this record.",
    },
  },
  {
    materialId: "bi-bi2te3",
    identitySourceIds: ["src-bichalcogenide-ri"],
    phaseSourceIds: ["src-bichalcogenide-ri"],
    ramanSourceIds: ["src-bichalcogenide-ri"],
    modeSourceId: "src-bichalcogenide-ri",
    spectrumLabel: "Bulk Bi2Te3 Raman and far-infrared reference",
    evidenceType: "experimental",
    conditions: { sampleForm: "bulk crystal" },
  },
  {
    materialId: "bi-bi2se3",
    identitySourceIds: ["src-bichalcogenide-ri"],
    phaseSourceIds: ["src-bichalcogenide-ri"],
    ramanSourceIds: ["src-bichalcogenide-ri"],
    modeSourceId: "src-bichalcogenide-ri",
    spectrumLabel: "Bulk Bi2Se3 Raman and far-infrared reference",
    evidenceType: "experimental",
    conditions: { sampleForm: "bulk crystal" },
  },
  {
    materialId: "mg-mgco3",
    identitySourceIds: ["src-mgco3-raman"],
    phaseSourceIds: ["src-mgco3-raman"],
    ramanSourceIds: ["src-mgco3-raman"],
    modeSourceId: "src-mgco3-raman",
    spectrumLabel: "Source-exact magnesite Raman fundamentals",
    evidenceType: "experimental",
    conditions: { sampleForm: "magnesite crystal" },
  },
  {
    materialId: "mg-mgso4-7h2o",
    identitySourceIds: ["src-epsomite-raman"],
    phaseSourceIds: ["src-epsomite-raman"],
    ramanSourceIds: ["src-epsomite-raman"],
    modeSourceId: "src-epsomite-raman",
    spectrumLabel: "Hydrate-specific epsomite Raman spectrum",
    evidenceType: "experimental",
    conditions: {
      sampleForm: "crystalline MgSO4 heptahydrate",
      notes:
        "Lattice, sulfate, and water modes remain hydration-state specific.",
    },
  },
  {
    materialId: "mg-mg2sio4",
    identitySourceIds: ["src-forsterite-raman"],
    phaseSourceIds: ["src-forsterite-raman"],
    ramanSourceIds: ["src-forsterite-raman"],
    modeSourceId: "src-forsterite-raman",
    spectrumLabel: "Oriented forsterite single-crystal Ag series",
    evidenceType: "experimental",
    conditions: {
      temperatureK: 293,
      excitationWavelengthNm: 488,
      sampleForm: "oriented single crystal",
      notes:
        "The complete publication also reports B1g, B2g, and B3g families.",
    },
  },
  {
    materialId: "mg-mgal2o4",
    identitySourceIds: ["src-mgal2o4-ri"],
    phaseSourceIds: ["src-mgal2o4-ri"],
    ramanSourceIds: ["src-mgal2o4-ri"],
    modeSourceId: "src-mgal2o4-ri",
    spectrumLabel: "Complete first-order Raman set for oriented MgAl2O4 spinel",
    evidenceType: "experimental",
    conditions: { sampleForm: "oriented single crystal" },
  },
  {
    materialId: "mg-mgtio3",
    identitySourceIds: ["src-mgtio3-raman"],
    phaseSourceIds: ["src-mgtio3-raman"],
    ramanSourceIds: ["src-mgtio3-raman"],
    modeSourceId: "src-mgtio3-raman",
    spectrumLabel: "Source-exact geikielite MgTiO3 ten-mode Raman table",
    evidenceType: "experimental",
    conditions: {
      sampleForm: "geikielite crystal",
      notes: "Ag and Eg symmetries are retained mode by mode.",
    },
  },
  {
    materialId: "mg-mgwo4",
    identitySourceIds: ["src-mgwo4-raman"],
    phaseSourceIds: ["src-mgwo4-raman", "src-mgwo4-phase-2026"],
    ramanSourceIds: ["src-mgwo4-raman"],
    modeSourceId: "src-mgwo4-raman",
    spectrumLabel:
      "Ambient monoclinic P2/c MgWO4 single-crystal Raman spectrum",
    evidenceType: "experimental",
    conditions: {
      temperatureK: 293,
      sampleForm: "flux-grown single crystal",
      notes:
        "The preparation-specific tetragonal product is a separate phase record and is not merged here.",
    },
  },
  {
    materialId: "mg-mgo",
    identitySourceIds: ["src-mgo-raman-surface"],
    phaseSourceIds: ["src-mgo-raman-surface", "src-mgo-thz-low"],
    ramanSourceIds: ["src-mgo-raman-surface"],
    modeSourceId: "src-mgo-raman-surface",
    spectrumLabel: "Canonical bulk MgO · first-order Raman inactive",
    evidenceType: "experimental",
    conditions: {
      sampleForm: "ideal bulk rock-salt phase",
      notes:
        "Hydroxylated nanoparticle surface bands are intentionally excluded from this canonical spectrum.",
    },
  },
];

export const legacyMaterialEvidenceById = new Map(
  legacyMaterialEvidence.map((record) => [record.materialId, record]),
);

export const curatedElectrodynamicProperties = [
  ...legacyCuratedProperties,
  ...semiconductorCuratedProperties,
  ...magneticCuratedProperties,
];

export const thzEvidenceSourceDefaults = sourceDefaults;
