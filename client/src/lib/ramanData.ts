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
      { freq: 90, symmetry: "T₂", assignment: "Bi–O lattice" },
      { freq: 130, symmetry: "T₂", assignment: "Bi–O lattice" },
      { freq: 175, symmetry: "A₁", assignment: "Bi–O bending" },
      { freq: 220, symmetry: "E", assignment: "O displacement" },
      { freq: 290, symmetry: "T₂", assignment: "O displacement" },
      { freq: 350, symmetry: "A₁", assignment: "Bi–O stretching" },
      { freq: 450, symmetry: "T₂", assignment: "Bi–O stretching" },
      { freq: 560, symmetry: "A₁", assignment: "Bi–O stretching" },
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
      { freq: 100, symmetry: "Ag", assignment: "Bi–S lattice" },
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
        freq: 62,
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
        freq: 175,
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
      { freq: 213, symmetry: "Eg", assignment: "Translational (T) mode" },
      { freq: 330, symmetry: "Eg", assignment: "Librational (L) mode" },
      { freq: 738, symmetry: "Eg", assignment: "ν₄ in-plane CO₃ bending" },
      {
        freq: 1094,
        symmetry: "A₁g",
        assignment: "ν₁ symmetric CO₃ stretching",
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
      { freq: 362, symmetry: "A", assignment: "ν₂ SO₄ bending" },
      { freq: 450, symmetry: "A", assignment: "ν₄ SO₄ bending" },
      { freq: 613, symmetry: "A", assignment: "ν₄ SO₄ bending" },
      {
        freq: 983,
        symmetry: "A₁",
        assignment: "ν₁ symmetric SO₄ stretching (dominant)",
      },
      {
        freq: 1105,
        symmetry: "F₂",
        assignment: "ν₃ antisymmetric SO₄ stretching",
      },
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
      { freq: 226, symmetry: "Ag", assignment: "SiO₄ translation" },
      { freq: 304, symmetry: "Ag", assignment: "Mg–O lattice" },
      { freq: 325, symmetry: "Ag", assignment: "Mg–O lattice" },
      { freq: 368, symmetry: "Ag", assignment: "Mg–O bending" },
      { freq: 424, symmetry: "Ag", assignment: "Mg–O bending" },
      { freq: 590, symmetry: "Ag", assignment: "Si–O bending" },
      { freq: 608, symmetry: "Ag", assignment: "Si–O bending" },
      { freq: 824, symmetry: "Ag", assignment: "Si–O(2) stretching" },
      { freq: 855, symmetry: "Ag", assignment: "Si–O(3) stretching" },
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
      { freq: 225, symmetry: "Ag", assignment: "Mg–O/Ti–O lattice" },
      { freq: 306, symmetry: "Ag", assignment: "Mg–O/Ti–O lattice" },
      { freq: 398, symmetry: "Ag", assignment: "O octahedra vibration" },
      { freq: 500, symmetry: "Ag", assignment: "O octahedra vibration" },
      { freq: 715, symmetry: "Ag", assignment: "Ti–O stretching" },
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
      { freq: 359, symmetry: "Ag", assignment: "W–O bending" },
      { freq: 405, symmetry: "Ag", assignment: "W–O bending" },
      { freq: 710, symmetry: "Ag", assignment: "W–O stretching" },
      { freq: 880, symmetry: "Ag", assignment: "W–O antisymmetric stretching" },
    ],
  },
  {
    name: "MgO",
    formula: "MgO",
    structure: "Cubic (Fm-3m), periclase",
    description:
      "Periclase; refractory oxide. First-order Raman inactive in bulk (centrosymmetric rock salt) but active in nanoparticles via surface phonon modes.",
    collectionIds: ["magnesium"],
    color: "#A7F3D0",
    modes: [
      {
        freq: 278,
        symmetry: "TA(X)",
        assignment: "Zone-boundary TA phonon (surface-activated)",
      },
      {
        freq: 445,
        symmetry: "TO(Γ)",
        assignment: "Transverse optical mode (surface-activated)",
      },
      { freq: 595, symmetry: "Surface", assignment: "Surface phonon mode" },
      { freq: 719, symmetry: "Surface", assignment: "Surface phonon mode" },
    ],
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
