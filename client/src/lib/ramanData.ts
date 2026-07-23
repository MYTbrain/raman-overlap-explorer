// Raman Mode Data: Bismuth and Magnesium Compounds
// Tolerance for overlap: ±15 cm⁻¹
// Sources: Published Raman spectroscopy literature (2008–2025)

export interface RamanMode {
  freq: number;
  symmetry: string;
  assignment: string;
}

export interface Compound {
  name: string;
  formula: string;
  structure: string;
  description: string;
  modes: RamanMode[];
  collectionIds: readonly string[];
  color: string;
}

export interface OverlapPair {
  materialAName: string;
  materialAFormula: string;
  shiftACm1: number;
  symmetryA: string;
  assignmentA: string;
  materialBName: string;
  materialBFormula: string;
  shiftBCm1: number;
  symmetryB: string;
  assignmentB: string;
  deltaCm1: number;
  absoluteDeltaCm1: number;
}

export const TOLERANCE = 15; // cm⁻¹

export const bismuthCompounds: Compound[] = [
  {
    name: "α-Bi₂O₃",
    formula: "Bi₂O₃",
    structure: "Monoclinic (P2₁/c)",
    description:
      "Most stable polymorph of bismuth oxide at room temperature. Bi atoms dominate vibrations below 120 cm⁻¹; O displacements above 150 cm⁻¹.",
    collectionIds: ["bismuth"],
    color: "#D97706",
    modes: [
      { freq: 89, symmetry: "Ag", assignment: "Bi–O lattice / translational" },
      { freq: 120, symmetry: "Ag", assignment: "Bi–O translational" },
      { freq: 153, symmetry: "Ag", assignment: "Bi–O bending" },
      { freq: 213, symmetry: "Ag", assignment: "O displacement" },
      { freq: 282, symmetry: "Ag", assignment: "O displacement" },
      { freq: 309, symmetry: "Ag", assignment: "O displacement" },
      { freq: 370, symmetry: "Ag", assignment: "Bi–O stretching" },
      { freq: 449, symmetry: "Ag", assignment: "Bi–O stretching" },
      { freq: 510, symmetry: "Ag", assignment: "Bi–O stretching" },
    ],
  },
  {
    name: "β-Bi₂O₃",
    formula: "Bi₂O₃",
    structure: "Tetragonal (P4₂₁c)",
    description:
      "Metastable tetragonal polymorph of bismuth oxide. Identified by characteristic peaks at 122 and 313 cm⁻¹.",
    collectionIds: ["bismuth"],
    color: "#F59E0B",
    modes: [
      { freq: 122, symmetry: "A₁", assignment: "Bi–O lattice" },
      { freq: 313, symmetry: "B₂", assignment: "Bi–O stretching" },
    ],
  },
  {
    name: "γ-Bi₂O₃",
    formula: "Bi₂O₃",
    structure: "BCC (I23, sillenite)",
    description:
      "High-temperature metastable BCC polymorph. Photocatalytic applications for water purification and splitting.",
    collectionIds: ["bismuth"],
    color: "#FBBF24",
    modes: [
      {
        freq: 81,
        symmetry: "A",
        assignment: "Stabilized nanoparticle lattice mode",
      },
      {
        freq: 89,
        symmetry: "A",
        assignment: "Stabilized nanoparticle lattice mode",
      },
      {
        freq: 111,
        symmetry: "E/F",
        assignment: "Stabilized nanoparticle lattice mode",
      },
      {
        freq: 125,
        symmetry: "E",
        assignment: "Stabilized nanoparticle lattice mode",
      },
      {
        freq: 141,
        symmetry: "A",
        assignment: "Stabilized nanoparticle lattice mode",
      },
      {
        freq: 157,
        symmetry: "A",
        assignment: "Stabilized nanoparticle lattice mode",
      },
      { freq: 206, symmetry: "F", assignment: "Bi–O vibration" },
      { freq: 257, symmetry: "E", assignment: "Bi–O vibration" },
      { freq: 281, symmetry: "A", assignment: "O displacement" },
      { freq: 312, symmetry: "A", assignment: "O displacement" },
      { freq: 344, symmetry: "F", assignment: "Bi–O vibration" },
      { freq: 381, symmetry: "E", assignment: "Bi–O vibration" },
      { freq: 436, symmetry: "F", assignment: "Bi–O vibration" },
      { freq: 448, symmetry: "E", assignment: "Bi–O vibration" },
      {
        freq: 481,
        symmetry: "—",
        assignment: "Reported, unassigned nanoparticle line",
      },
      { freq: 494, symmetry: "F", assignment: "Bi–O vibration" },
      { freq: 528, symmetry: "A", assignment: "Bi–O vibration" },
      {
        freq: 567,
        symmetry: "—",
        assignment: "Reported, unassigned nanoparticle line",
      },
      { freq: 614, symmetry: "E", assignment: "Bi–O vibration" },
      { freq: 628, symmetry: "F", assignment: "Bi–O vibration" },
    ],
  },
  {
    name: "BiVO₄",
    formula: "BiVO₄",
    structure: "Monoclinic scheelite (I2/a)",
    description:
      "Visible-light photocatalyst for photoelectrochemical water splitting. Band gap ~2.4 eV. Dominant peak at 828 cm⁻¹ (symmetric V–O stretch).",
    collectionIds: ["bismuth"],
    color: "#EF4444",
    modes: [
      { freq: 129, symmetry: "Ag", assignment: "Lattice: [VO₄] rotation" },
      { freq: 212, symmetry: "Ag", assignment: "Lattice: [VO₄] translation" },
      { freq: 334, symmetry: "Ag", assignment: "Symmetric V–O bending" },
      { freq: 371, symmetry: "Bg", assignment: "Antisymmetric V–O bending" },
      { freq: 716, symmetry: "Bg", assignment: "Antisymmetric V–O stretching" },
      {
        freq: 828,
        symmetry: "Ag",
        assignment: "Symmetric V–O stretching (dominant)",
      },
    ],
  },
  {
    name: "BiFeO₃",
    formula: "BiFeO₃",
    structure: "Rhombohedral perovskite (R3c)",
    description:
      "Multiferroic material exhibiting both ferroelectric and antiferromagnetic order. 13 Raman-active modes (4A₁ + 9E) predicted by group theory.",
    collectionIds: ["bismuth"],
    color: "#F97316",
    modes: [
      { freq: 152, symmetry: "A₁(TO)", assignment: "Bi displacement" },
      { freq: 177, symmetry: "A₁(TO)", assignment: "Bi displacement" },
      { freq: 224, symmetry: "A₁(TO)", assignment: "Bi–O stretching" },
      { freq: 270, symmetry: "E(TO)", assignment: "Fe–O bending" },
      { freq: 299, symmetry: "E(TO)", assignment: "Fe–O bending" },
      { freq: 355, symmetry: "E(TO)", assignment: "Fe–O bending" },
      { freq: 473, symmetry: "E(TO)", assignment: "Fe–O stretching" },
      { freq: 554, symmetry: "E(TO)", assignment: "Fe–O stretching" },
      { freq: 618, symmetry: "E(TO)", assignment: "Fe–O stretching" },
    ],
  },
  {
    name: "Bi₂S₃",
    formula: "Bi₂S₃",
    structure: "Orthorhombic (Pbnm)",
    description:
      "Bismuth sulfide semiconductor. Applications in thermoelectrics, photovoltaics, and photocatalysis. Dominant Ag and B₁g modes.",
    collectionIds: ["bismuth"],
    color: "#84CC16",
    modes: [
      { freq: 186, symmetry: "Ag", assignment: "Bi–S stretching" },
      { freq: 236, symmetry: "Ag", assignment: "Bi–S stretching" },
      { freq: 259, symmetry: "B₁g", assignment: "Bi–S stretching" },
    ],
  },
  {
    name: "Bi₂Te₃",
    formula: "Bi₂Te₃",
    structure: "Rhombohedral (R-3m)",
    description:
      "Topological insulator and efficient thermoelectric material. Three main Raman-active modes in bulk; layer-dependent frequency shifts.",
    collectionIds: ["bismuth"],
    color: "#06B6D4",
    modes: [
      {
        freq: 62.5,
        symmetry: "A¹₁g",
        assignment: "Out-of-plane Bi–Te vibration",
      },
      { freq: 102, symmetry: "E²g", assignment: "In-plane Bi–Te vibration" },
      {
        freq: 134,
        symmetry: "A²₁g",
        assignment: "Out-of-plane Te–Bi–Te vibration",
      },
    ],
  },
  {
    name: "Bi₂Se₃",
    formula: "Bi₂Se₃",
    structure: "Rhombohedral (R-3m)",
    description:
      "Topological insulator with thermoelectric and optoelectronic applications. Isostructural to Bi₂Te₃ with higher-frequency modes due to lighter Se atoms.",
    collectionIds: ["bismuth"],
    color: "#8B5CF6",
    modes: [
      {
        freq: 72,
        symmetry: "A¹₁g",
        assignment: "Out-of-plane Bi–Se vibration",
      },
      { freq: 131, symmetry: "E²g", assignment: "In-plane Bi–Se vibration" },
      {
        freq: 174,
        symmetry: "A²₁g",
        assignment: "Out-of-plane Se–Bi–Se vibration",
      },
    ],
  },
];

export const magnesiumCompounds: Compound[] = [
  {
    name: "MgCO₃",
    formula: "MgCO₃",
    structure: "Rhombohedral (R-3c), magnesite",
    description:
      "Magnesite; important carbonate mineral in geological and industrial contexts. Four well-characterized Raman modes.",
    collectionIds: ["magnesium"],
    color: "#10B981",
    modes: [
      { freq: 212, symmetry: "Eg", assignment: "Translational mode · weak" },
      { freq: 332, symmetry: "Eg", assignment: "Librational mode · strong" },
      {
        freq: 735,
        symmetry: "Eg",
        assignment: "ν₄ in-plane CO₃ bending · weak",
      },
      {
        freq: 1096,
        symmetry: "A₁g",
        assignment: "ν₁ symmetric CO₃ stretching · strong",
      },
    ],
  },
  {
    name: "MgSO₄·7H₂O",
    formula: "MgSO₄·7H₂O",
    structure: "Orthorhombic (P2₁2₁2₁), epsomite",
    description:
      "Epsomite (Epsom salt); common hydrated magnesium sulfate mineral. Diagnostic ν₁ SO₄ peak at 983 cm⁻¹.",
    collectionIds: ["magnesium"],
    color: "#34D399",
    modes: [
      { freq: 154, symmetry: "—", assignment: "Epsomite lattice mode" },
      { freq: 245, symmetry: "—", assignment: "Epsomite lattice mode" },
      { freq: 369, symmetry: "—", assignment: "Epsomite lattice mode" },
      { freq: 447, symmetry: "—", assignment: "ν₂ SO₄ bending" },
      { freq: 459, symmetry: "—", assignment: "ν₂ SO₄ bending · weak" },
      { freq: 470, symmetry: "—", assignment: "ν₂ SO₄ bending · weak" },
      { freq: 612, symmetry: "—", assignment: "ν₄ SO₄ bending" },
      { freq: 984.1, symmetry: "—", assignment: "ν₁ symmetric SO₄ stretching" },
      {
        freq: 1061,
        symmetry: "—",
        assignment: "ν₃ antisymmetric SO₄ stretching",
      },
      {
        freq: 1095,
        symmetry: "—",
        assignment: "ν₃ antisymmetric SO₄ stretching",
      },
      {
        freq: 1134,
        symmetry: "—",
        assignment: "ν₃ antisymmetric SO₄ stretching",
      },
      { freq: 1672, symmetry: "—", assignment: "H₂O bending" },
      { freq: 3217, symmetry: "—", assignment: "H₂O stretching" },
      { freq: 3303, symmetry: "—", assignment: "H₂O stretching" },
      { freq: 3425, symmetry: "—", assignment: "H₂O stretching" },
    ],
  },
  {
    name: "Mg₂SiO₄",
    formula: "Mg₂SiO₄",
    structure: "Orthorhombic (Pbnm), forsterite",
    description:
      "Forsterite; major constituent of Earth's upper mantle and the Mg-rich end-member of the olivine series. 36 Raman-active modes total.",
    collectionIds: ["magnesium"],
    color: "#6EE7B7",
    modes: [
      { freq: 183, symmetry: "Ag", assignment: "SiO₄ translation" },
      { freq: 227, symmetry: "Ag", assignment: "SiO₄ translation" },
      { freq: 305, symmetry: "Ag", assignment: "Mg–O lattice" },
      { freq: 329, symmetry: "Ag", assignment: "Mg–O lattice" },
      { freq: 340, symmetry: "Ag", assignment: "Mg–O bending" },
      { freq: 424, symmetry: "Ag", assignment: "Mg–O bending" },
      { freq: 546, symmetry: "Ag", assignment: "Si–O bending" },
      { freq: 609, symmetry: "Ag", assignment: "Si–O bending" },
      { freq: 826, symmetry: "Ag", assignment: "Si–O(2) stretching" },
      { freq: 856, symmetry: "Ag", assignment: "Si–O(3) stretching" },
      { freq: 966, symmetry: "Ag", assignment: "Asymmetric Si–O stretching" },
    ],
  },
  {
    name: "MgAl₂O₄",
    formula: "MgAl₂O₄",
    structure: "Cubic (Fd-3m), spinel",
    description:
      "Spinel; refractory ceramic used in high-temperature applications. Five Raman-active modes: A₁g + Eg + 3T₂g.",
    collectionIds: ["magnesium"],
    color: "#059669",
    modes: [
      { freq: 311, symmetry: "T₂g", assignment: "Mg–O lattice vibration" },
      { freq: 410, symmetry: "Eg", assignment: "Al–O bending" },
      { freq: 492, symmetry: "T₂g", assignment: "Al–O bending" },
      { freq: 671, symmetry: "T₂g", assignment: "Al–O stretching" },
      { freq: 772, symmetry: "A₁g", assignment: "Al–O symmetric stretching" },
    ],
  },
  {
    name: "MgTiO₃",
    formula: "MgTiO₃",
    structure: "Rhombohedral (R-3), ilmenite",
    description:
      "Geikielite; microwave dielectric ceramic with ilmenite structure. All five Raman-active modes have Ag symmetry.",
    collectionIds: ["magnesium"],
    color: "#047857",
    modes: [
      { freq: 224, symmetry: "Eg", assignment: "ν₅ lattice vibration" },
      { freq: 281, symmetry: "Ag", assignment: "ν₅ lattice vibration" },
      { freq: 306, symmetry: "Eg", assignment: "ν₄ lattice vibration" },
      { freq: 327, symmetry: "Ag", assignment: "ν₄ lattice vibration" },
      { freq: 352, symmetry: "Ag", assignment: "ν₃ octahedral vibration" },
      { freq: 397, symmetry: "Eg", assignment: "ν₃ octahedral vibration" },
      { freq: 485, symmetry: "Eg", assignment: "ν₂ octahedral vibration" },
      { freq: 487, symmetry: "Ag", assignment: "ν₂ octahedral vibration" },
      { freq: 641, symmetry: "Eg", assignment: "ν₁ Ti–O stretching" },
      { freq: 714, symmetry: "Ag", assignment: "ν₁ Ti–O stretching" },
    ],
  },
  {
    name: "MgWO₄",
    formula: "MgWO₄",
    structure: "Monoclinic (P2/c), wolframite",
    description:
      "Magnesium tungstate; scintillator and photocatalyst material. Vibrational modes dominated by WO₄ tetrahedra.",
    collectionIds: ["magnesium"],
    color: "#065F46",
    modes: [
      { freq: 97.4, symmetry: "Bg", assignment: "External lattice mode" },
      { freq: 155.9, symmetry: "Ag", assignment: "External lattice mode" },
      { freq: 185.1, symmetry: "Bg", assignment: "External lattice mode" },
      { freq: 215, symmetry: "Bg", assignment: "External lattice mode" },
      { freq: 266.7, symmetry: "Bg", assignment: "External lattice mode" },
      { freq: 277.1, symmetry: "Ag", assignment: "External lattice mode" },
      { freq: 294.1, symmetry: "Ag", assignment: "W–O bending" },
      { freq: 313.9, symmetry: "Bg", assignment: "W–O bending" },
      { freq: 351.9, symmetry: "Ag", assignment: "W–O bending" },
      { freq: 384.8, symmetry: "Bg", assignment: "W–O bending" },
      { freq: 405.2, symmetry: "Bg", assignment: "W–O bending" },
      { freq: 420.4, symmetry: "Ag", assignment: "W–O bending" },
      { freq: 518.1, symmetry: "Bg", assignment: "W–O stretching" },
      { freq: 551.6, symmetry: "Ag", assignment: "W–O stretching" },
      { freq: 683.9, symmetry: "Bg", assignment: "W–O stretching" },
      { freq: 713.2, symmetry: "Ag", assignment: "W–O stretching" },
      { freq: 808.5, symmetry: "Bg", assignment: "W–O stretching" },
      { freq: 916.8, symmetry: "Ag", assignment: "W–O stretching" },
    ],
  },
  {
    name: "MgO",
    formula: "MgO",
    structure: "Cubic (Fm-3m), periclase",
    description:
      "Periclase; refractory oxide. Ideal bulk rock-salt MgO is first-order Raman inactive; surface-conditioned nanoparticle bands are kept outside this canonical spectrum.",
    collectionIds: ["magnesium"],
    color: "#A7F3D0",
    modes: [],
  },
];

// Compute overlapping pairs
export function computeOverlaps(tolerance: number = TOLERANCE): OverlapPair[] {
  const overlaps: OverlapPair[] = [];

  for (const bi of bismuthCompounds) {
    for (const mg of magnesiumCompounds) {
      for (const biMode of bi.modes) {
        for (const mgMode of mg.modes) {
          const diff = Math.abs(biMode.freq - mgMode.freq);
          if (diff <= tolerance) {
            overlaps.push({
              materialAName: bi.name,
              materialAFormula: bi.formula,
              shiftACm1: biMode.freq,
              symmetryA: biMode.symmetry,
              assignmentA: biMode.assignment,
              materialBName: mg.name,
              materialBFormula: mg.formula,
              shiftBCm1: mgMode.freq,
              symmetryB: mgMode.symmetry,
              assignmentB: mgMode.assignment,
              deltaCm1: biMode.freq - mgMode.freq,
              absoluteDeltaCm1: diff,
            } as OverlapPair);
          }
        }
      }
    }
  }

  return overlaps.sort(
    (a, b) =>
      a.materialAName.localeCompare(b.materialAName) ||
      a.shiftACm1 - b.shiftACm1,
  );
}

// Get unique compound pairs that have overlaps
export function getOverlappingPairs(overlaps: OverlapPair[]) {
  const pairMap = new Map<
    string,
    {
      materialAName: string;
      materialBName: string;
      count: number;
      overlaps: OverlapPair[];
    }
  >();
  for (const ov of overlaps) {
    const key = `${ov.materialAName}||${ov.materialBName}`;
    if (!pairMap.has(key)) {
      pairMap.set(key, {
        materialAName: ov.materialAName,
        materialBName: ov.materialBName,
        count: 0,
        overlaps: [],
      });
    }
    const entry = pairMap.get(key)!;
    entry.count++;
    entry.overlaps.push(ov);
  }
  return Array.from(pairMap.values()).sort((a, b) => b.count - a.count);
}

// Get color for a frequency value (spectral gradient)
export function getFreqColor(freq: number): string {
  if (freq < 150) return "#a78bfa"; // violet
  if (freq < 300) return "#38bdf8"; // sky blue
  if (freq < 500) return "#34d399"; // emerald
  if (freq < 700) return "#fbbf24"; // amber
  if (freq < 900) return "#f97316"; // orange
  return "#ef4444"; // red
}

// Get compound by name
export function getCompound(name: string): Compound | undefined {
  return [...bismuthCompounds, ...magnesiumCompounds].find(
    (c) => c.name === name,
  );
}
