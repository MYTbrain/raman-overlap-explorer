// Electrodynamic data module — shared between ElectrodynamicPanel and export functions

export type ModeInsight = {
  freqRange: [number, number];
  phenomenon: string;
  detail: string;
  severity: "high" | "medium" | "low";
};

export type ElectroProperty = {
  property: string;
  value: string;
  significance: string;
};

export type PairProperty = {
  contrast: string;
  opportunity: string;
};

export const modeInsights: Record<string, ModeInsight[]> = {
  "BiFeO₃": [
    {
      freqRange: [150, 200],
      phenomenon: "Ferroelectric soft mode",
      detail:
        "Bi displacement modes at 152–177 cm⁻¹ directly couple to spontaneous polarization (~100 μC/cm²). These modes soften near the Curie temperature, causing giant dielectric anomalies.",
      severity: "high",
    },
    {
      freqRange: [200, 260],
      phenomenon: "Polarization-strain coupling",
      detail:
        "A₁(TO) modes at 224 cm⁻¹ involve Bi–O stretching that modulates the rhombohedral distortion. Domain wall conductivity (100-1000× bulk) is activated when these phonons scatter at 71° and 109° walls.",
      severity: "high",
    },
    {
      freqRange: [260, 360],
      phenomenon: "Magnon-phonon coupling",
      detail:
        "E(TO) Fe–O bending modes at 270–355 cm⁻¹ couple to the antiferromagnetic spin cycloid. This enables magnetoelectric cross-coupling — electric field control of magnetic order via lattice vibrations.",
      severity: "high",
    },
    {
      freqRange: [450, 650],
      phenomenon: "Charge transfer excitation",
      detail:
        "Fe–O stretching modes at 473–618 cm⁻¹ overlap with Fe³⁺ d-d transitions. At 618 cm⁻¹, the phonon energy matches the optical band gap onset (~2.1 eV), enabling photovoltaic anomalous effects.",
      severity: "medium",
    },
  ],
  "BiVO₄": [
    {
      freqRange: [100, 250],
      phenomenon: "Polaron formation onset",
      detail:
        "External lattice modes at 130–212 cm⁻¹ involve V–O–V bending that creates the potential wells trapping photogenerated electrons as small polarons. Mobility limited to ~0.1 cm²/V·s.",
      severity: "high",
    },
    {
      freqRange: [300, 400],
      phenomenon: "Electron-phonon coupling",
      detail:
        "VO₄ bending modes at 324–371 cm⁻¹ are the primary phonon modes that dress charge carriers. Strong coupling (λ ≈ 1.5–2.0) means carriers hop between V sites with phonon assistance.",
      severity: "high",
    },
    {
      freqRange: [700, 900],
      phenomenon: "V–O stretching & band edge",
      detail:
        "Symmetric V–O stretch at 828 cm⁻¹ (~0.1 eV) sets the phonon energy scale for carrier thermalization. Size-dependent dielectric constant (κ ≈ 10-15) shifts with this mode frequency.",
      severity: "medium",
    },
  ],
  "Bi₂Te₃": [
    {
      freqRange: [35, 80],
      phenomenon: "Topological surface phonons",
      detail:
        "E²g mode at 36 cm⁻¹ and A¹₁g at 62 cm⁻¹ are in-plane/out-of-plane quintuple layer vibrations. These couple to topological surface states, enabling phonon-mediated backscattering immunity.",
      severity: "high",
    },
    {
      freqRange: [80, 140],
      phenomenon: "Transport anisotropy driver",
      detail:
        "A²₁g mode at 102 cm⁻¹ and E²g at 134 cm⁻¹ involve inter-layer van der Waals vibrations. The ~3:1 electron transport anisotropy originates from these modes modulating interlayer hopping.",
      severity: "high",
    },
  ],
  "Bi₂Se₃": [
    {
      freqRange: [70, 135],
      phenomenon: "Topological insulator phonons",
      detail:
        "A¹₁g (72 cm⁻¹) and E²g (131 cm⁻¹) modes modulate the quintuple layer spacing. Protected surface states show weak antilocalization signatures that couple to these lattice vibrations.",
      severity: "medium",
    },
  ],
  "α-Bi₂O₃": [
    {
      freqRange: [80, 160],
      phenomenon: "Semimetallic band overlap",
      detail:
        "Low-frequency Bi–O translational modes (89–153 cm⁻¹) modulate the band overlap that gives α-Bi₂O₃ its semimetallic character. Dielectric response becomes complex and frequency-dependent here.",
      severity: "medium",
    },
    {
      freqRange: [200, 380],
      phenomenon: "Surface state coupling",
      detail:
        "O displacement and Bi–O stretching modes (213–370 cm⁻¹) at the surface create topological-like states. These frequencies show anomalous dielectric response due to surface conductivity enhancement.",
      severity: "medium",
    },
    {
      freqRange: [440, 520],
      phenomenon: "Bi–O bond polarizability",
      detail:
        "High-frequency Bi–O stretching (449–510 cm⁻¹) directly modulates the electronic polarizability. This drives the ferroelectric-like anomalies observed in thin films.",
      severity: "low",
    },
  ],
  "β-Bi₂O₃": [
    {
      freqRange: [80, 200],
      phenomenon: "Phase instability modes",
      detail:
        "Low-frequency modes (93–159 cm⁻¹) are soft modes associated with the β→α phase transition. Dielectric constant (κ ≈ 8-10) shows anomalies near these frequencies.",
      severity: "medium",
    },
    {
      freqRange: [300, 470],
      phenomenon: "Ionic conductivity pathway",
      detail:
        "O–Bi–O bending and stretching modes (313–460 cm⁻¹) define the oxygen vacancy migration pathway. Activation energy ~0.5-1.0 eV for conductivity correlates with these mode energies.",
      severity: "medium",
    },
  ],
  "γ-Bi₂O₃": [
    {
      freqRange: [80, 230],
      phenomenon: "Defect fluorite dynamics",
      detail:
        "Lattice modes (97–220 cm⁻¹) in the defect fluorite structure involve oxygen vacancy ordering. These modes are sensitive to the 1/4 oxygen site vacancy that enables ionic conductivity.",
      severity: "medium",
    },
    {
      freqRange: [280, 550],
      phenomenon: "Dielectric relaxation",
      detail:
        "O displacement modes (290–540 cm⁻¹) contribute to the moderate dielectric constant (κ ≈ 7-8). Relatively low loss makes γ-Bi₂O₃ suitable for capacitor applications.",
      severity: "low",
    },
  ],
  "Bi₂S₃": [
    {
      freqRange: [100, 200],
      phenomenon: "1D chain anisotropy",
      detail:
        "Low-frequency modes (102–186 cm⁻¹) involve inter-chain vibrations in the 1D ribbon structure. Strong dielectric anisotropy arises because polarizability differs by >2× along vs. across chains.",
      severity: "high",
    },
    {
      freqRange: [230, 280],
      phenomenon: "Narrow gap modulation",
      detail:
        "Bi–S stretching at 236–260 cm⁻¹ directly modulates the ~1.3 eV band gap. These phonons enable infrared photoresponse and are key to thermoelectric performance.",
      severity: "medium",
    },
  ],
  MgO: [
    {
      freqRange: [250, 300],
      phenomenon: "Zone-boundary activation",
      detail:
        "TA(X) phonon at 278 cm⁻¹ is normally Raman-inactive in bulk MgO but activates at nanoparticle surfaces. This surface phonon directly probes the high-κ dielectric interface (κ ≈ 9.8).",
      severity: "high",
    },
    {
      freqRange: [400, 470],
      phenomenon: "TO phonon & dielectric peak",
      detail:
        "Transverse optical mode at 445 cm⁻¹ defines the Reststrahlen band where dielectric constant diverges. This is the frequency where MgO transitions from transparent to reflective.",
      severity: "high",
    },
    {
      freqRange: [570, 730],
      phenomenon: "Surface phonon polaritons",
      detail:
        "Surface modes at 595–719 cm⁻¹ support surface phonon polaritons in nanostructures. These enable sub-diffraction IR imaging and thermal radiation engineering.",
      severity: "medium",
    },
  ],
  "MgCO₃": [
    {
      freqRange: [300, 350],
      phenomenon: "Lattice mode & thermal stability",
      detail:
        "Mg–O lattice modes at 329 cm⁻¹ weaken as temperature approaches decomposition (350°C). Mode softening signals the onset of CO₂ release and dielectric property changes.",
      severity: "medium",
    },
    {
      freqRange: [700, 750],
      phenomenon: "Carbonate bending & ionic transport",
      detail:
        "CO₃ out-of-plane bending at 738 cm⁻¹ correlates with carbonate ion mobility. At elevated temperatures, this mode broadens as ionic conductivity increases.",
      severity: "low",
    },
    {
      freqRange: [1050, 1120],
      phenomenon: "Symmetric stretch & polarizability",
      detail:
        "ν₁ CO₃ symmetric stretch at 1094 cm⁻¹ is the strongest Raman mode. Its frequency shift under pressure directly tracks the dielectric constant change.",
      severity: "low",
    },
  ],
  "MgSO₄·7H₂O": [
    {
      freqRange: [430, 470],
      phenomenon: "Sulfate deformation & hydration",
      detail:
        "ν₂ SO₄ bending at 450 cm⁻¹ is sensitive to hydration state. Water molecules in the crystal structure screen the ionic charges, modifying the effective dielectric response.",
      severity: "medium",
    },
    {
      freqRange: [600, 650],
      phenomenon: "Sulfate rocking & conductivity",
      detail:
        "ν₄ SO₄ antisymmetric bending at 617 cm⁻¹ involves charge redistribution within the sulfate tetrahedron. This mode energy sets the activation barrier for ionic conductivity.",
      severity: "medium",
    },
    {
      freqRange: [960, 1000],
      phenomenon: "Dominant polarizability mode",
      detail:
        "ν₁ symmetric SO₄ stretch at 983 cm⁻¹ dominates the Raman spectrum. This mode's large polarizability derivative makes MgSO₄·7H₂O useful as a Raman calibration standard.",
      severity: "low",
    },
  ],
  "Mg₂SiO₄": [
    {
      freqRange: [170, 240],
      phenomenon: "SiO₄ translation & microwave loss",
      detail:
        "SiO₄ translational modes at 183–226 cm⁻¹ determine the low-frequency tail of dielectric loss. Ultra-low tan δ < 0.001 at microwave frequencies originates from the rigidity of these modes.",
      severity: "medium",
    },
    {
      freqRange: [290, 430],
      phenomenon: "Mg–O lattice & thermal conductivity",
      detail:
        "Mg–O lattice and bending modes (304–424 cm⁻¹) are the primary heat carriers. Thermal conductivity (1.7–3.5 W/m·K) is set by the phonon mean free path at these frequencies.",
      severity: "medium",
    },
    {
      freqRange: [570, 620],
      phenomenon: "Si–O bending & insulation",
      detail:
        "Si–O bending modes at 590–608 cm⁻¹ define the electronic insulation gap. The wide band gap ensures negligible electronic conductivity up to ~1000°C.",
      severity: "low",
    },
    {
      freqRange: [800, 970],
      phenomenon: "Si–O stretching & substrate quality",
      detail:
        "Si–O stretching modes (824–966 cm⁻¹) are the highest-energy phonons. Their sharpness indicates crystalline quality — broader peaks signal defects that degrade microwave substrate performance.",
      severity: "low",
    },
  ],
  "MgAl₂O₄": [
    {
      freqRange: [290, 330],
      phenomenon: "Spinel lattice & isotropy",
      detail:
        "T₂g mode at 311 cm⁻¹ involves Mg–O vibrations in the tetrahedral site. Cubic symmetry ensures perfectly isotropic dielectric response (κ ≈ 8-9) — rare among complex oxides.",
      severity: "medium",
    },
    {
      freqRange: [390, 510],
      phenomenon: "Al–O framework & thermal stability",
      detail:
        "Eg and T₂g modes (410–492 cm⁻¹) involve the rigid Al–O octahedral framework. This rigidity gives MgAl₂O₄ exceptional thermal stability — no phase transitions to melting point.",
      severity: "medium",
    },
    {
      freqRange: [650, 790],
      phenomenon: "High-frequency Al–O & loss tangent",
      detail:
        "T₂g and A₁g modes (671–772 cm⁻¹) set the upper phonon cutoff. Dielectric loss improves significantly when MgTiO₃ is added, suggesting these modes mediate loss mechanisms.",
      severity: "low",
    },
  ],
  "MgTiO₃": [
    {
      freqRange: [200, 320],
      phenomenon: "Ilmenite lattice & high-κ origin",
      detail:
        "Ag modes at 225–306 cm⁻¹ involve coupled Mg–O/Ti–O vibrations. The high dielectric constant (κ ≈ 14-16) originates from the large Born effective charges on Ti in this frequency range.",
      severity: "high",
    },
    {
      freqRange: [380, 520],
      phenomenon: "Octahedral breathing & Q-factor",
      detail:
        "O octahedra vibrations at 398–500 cm⁻¹ determine the microwave Q-factor. Low dielectric loss at these frequencies makes MgTiO₃ ideal for resonators and filters.",
      severity: "high",
    },
    {
      freqRange: [690, 730],
      phenomenon: "Ti–O stretch & temperature coefficient",
      detail:
        "Ti–O stretching at 715 cm⁻¹ has a negative temperature coefficient of frequency. This enables temperature-compensated microwave devices when combined with positive-τ materials.",
      severity: "medium",
    },
  ],
  "MgWO₄": [
    {
      freqRange: [340, 420],
      phenomenon: "W–O bending & luminescence",
      detail:
        "W–O bending modes at 359–405 cm⁻¹ create the crystal field environment for photoluminescence. The ambient canonical material is monoclinic P2/c wolframite; a reported tetragonal product is preparation-specific and remains a separate phase record.",
      severity: "medium",
    },
    {
      freqRange: [690, 730],
      phenomenon: "W–O stretching & scintillation",
      detail:
        "W–O stretching at 710 cm⁻¹ involves the WO₄ tetrahedra that produce scintillation light. This phonon energy determines the Stokes shift and emission wavelength.",
      severity: "medium",
    },
    {
      freqRange: [860, 900],
      phenomenon: "Antisymmetric stretch & anisotropy",
      detail:
        "W–O antisymmetric stretch at 880 cm⁻¹ shows the monoclinic anisotropy. Different polarization responses along crystal axes enable polarization-sensitive optical detection.",
      severity: "low",
    },
  ],
};

export const electroProperties: Record<string, ElectroProperty[]> = {
  "α-Bi₂O₃": [
    {
      property: "Topological Surface States",
      value: "Present",
      significance:
        "Quantum spin Hall insulator candidate; nontrivial band topology",
    },
    {
      property: "Dielectric Response",
      value: "Complex frequency-dependent",
      significance: "Ferroelectric-like polarization anomalies",
    },
    {
      property: "Electron Transport",
      value: "Anisotropic (layered)",
      significance: "Surface conductivity enhanced; semimetallic character",
    },
  ],
  "β-Bi₂O₃": [
    {
      property: "Crystal Phase",
      value: "Tetragonal",
      significance: "Phase-dependent dielectric constant and conductivity",
    },
    {
      property: "Dielectric Constant",
      value: "κ ≈ 8-10",
      significance: "Moderate; transitions affect electrical properties",
    },
    {
      property: "Conductivity",
      value: "Temperature-dependent",
      significance: "Activation energy ~0.5-1.0 eV",
    },
  ],
  "γ-Bi₂O₃": [
    {
      property: "Dielectric Constant",
      value: "κ ≈ 7-8",
      significance: "Moderate; relatively low loss",
    },
    {
      property: "Ferroelectric Response",
      value: "Weak",
      significance: "Compared to BiFeO₃; limited polarization",
    },
    {
      property: "Thermal Stability",
      value: "Good",
      significance: "No phase transitions in typical range",
    },
  ],
  "BiVO₄": [
    {
      property: "Band Gap",
      value: "2.4-2.5 eV (direct)",
      significance: "Enables visible light absorption for photocatalysis",
    },
    {
      property: "Charge Carrier Mobility",
      value: "~0.1-1 cm²/V·s (low)",
      significance:
        "Limited by strong electron-phonon coupling and polaron formation",
    },
    {
      property: "Dielectric Constant",
      value: "Size-dependent; κ ≈ 10-15",
      significance: "Decreases with increasing nanoparticle size",
    },
    {
      property: "Key Challenge",
      value: "Poor electrical conductivity",
      significance: "Main limitation for photocatalytic applications",
    },
  ],
  "BiFeO₃": [
    {
      property: "Multiferroic Order",
      value: "Ferroelectric + Magnetic (rare)",
      significance:
        "Simultaneous ferroelectric and magnetic order at room temperature",
    },
    {
      property: "Spontaneous Polarization",
      value: "~100 μC/cm²",
      significance: "Large; strong polarization-strain coupling",
    },
    {
      property: "Domain Wall Conductivity",
      value: "100-1000× bulk",
      significance:
        "Enhanced conductivity at ferroelectric domain walls and vortex cores",
    },
    {
      property: "Dielectric Anomaly",
      value: "~380°C",
      significance: "Clear transition in dielectric constant",
    },
    {
      property: "Optical Band Gap",
      value: "~2.1 eV",
      significance: "Excellent visible light absorption",
    },
  ],
  "Bi₂S₃": [
    {
      property: "Dielectric Anisotropy",
      value: "Strong",
      significance: "Different response along different crystal axes",
    },
    {
      property: "Band Gap",
      value: "~1.3 eV (narrow)",
      significance: "Enables infrared response; layered structure",
    },
    {
      property: "Electrical Conductivity",
      value: "Low",
      significance: "Compared to Bi₂Te₃; main limitation for thermoelectrics",
    },
    {
      property: "Structure",
      value: "1D chains",
      significance: "Anisotropic electronic properties",
    },
  ],
  "Bi₂Te₃": [
    {
      property: "Electron Transport Anisotropy",
      value: "~3:1 (p-type); higher (n-type)",
      significance:
        "Extreme anisotropy; one of the most pronounced in materials",
    },
    {
      property: "Dielectric Anisotropy",
      value: "Strong (UV to IR)",
      significance: "Different response along stacking axis vs. in-plane",
    },
    {
      property: "Topological Properties",
      value: "Topological insulator",
      significance: "Protected surface states; weak antilocalization",
    },
    {
      property: "Plasmon Frequencies",
      value: "Anisotropic",
      significance: "Polarization-dependent Drude response",
    },
    {
      property: "Thermoelectric zT",
      value: "~0.9-1.0 (room temp)",
      significance: "Highest among low-temperature thermoelectrics",
    },
  ],
  "Bi₂Se₃": [
    {
      property: "Topological Surface States",
      value: "Protected",
      significance: "Unique transport properties; weak antilocalization",
    },
    {
      property: "Dielectric Anisotropy",
      value: "Moderate",
      significance: "Less pronounced than Bi₂Te₃",
    },
    {
      property: "Band Gap",
      value: "~0.3 eV (semimetallic)",
      significance: "Small gap; semimetallic character",
    },
  ],
  MgO: [
    {
      property: "Dielectric Constant",
      value: "κ ≈ 9.6-9.8",
      significance: "High-κ dielectric; enables gate dielectric applications",
    },
    {
      property: "Band Gap",
      value: "Eg ≈ 7.8 eV",
      significance: "Wide gap; excellent electrical insulator",
    },
    {
      property: "Dielectric Loss",
      value: "Low",
      significance: "Suitable for microwave and high-voltage applications",
    },
    {
      property: "Conductivity Transition",
      value: "Sharp increase at 500-800°C",
      significance: "Activation energy ~1.5-2.0 eV",
    },
  ],
  "MgCO₃": [
    {
      property: "Dielectric Constant",
      value: "κ ≈ 8-10",
      significance: "Moderate; frequency-dependent",
    },
    {
      property: "Thermal Decomposition",
      value: "Above 350°C",
      significance: "Affects high-temperature electrical properties",
    },
    {
      property: "Ionic Conductivity",
      value: "Low",
      significance: "Increases with temperature",
    },
  ],
  "MgSO₄·7H₂O": [
    {
      property: "Hydration Dependence",
      value: "Strong",
      significance:
        "Water content affects dielectric and electrical properties",
    },
    {
      property: "Ionic Conductivity",
      value: "From SO₄²⁻ and Mg²⁺",
      significance: "Increases with temperature",
    },
    {
      property: "Hygroscopic",
      value: "Yes",
      significance: "Moisture absorption alters electrical properties",
    },
  ],
  "Mg₂SiO₄": [
    {
      property: "Dielectric Constant",
      value: "κ ≈ 6.5-7.0 (low)",
      significance: "Excellent for microwave substrates",
    },
    {
      property: "Dielectric Loss",
      value: "Low (tan δ < 0.001)",
      significance: "Outstanding for high-frequency applications",
    },
    {
      property: "Thermal Conductivity",
      value: "κ_th ≈ 1.7-3.5 W/m·K",
      significance: "Moderate thermal properties",
    },
    {
      property: "Electrical Insulation",
      value: "Good at room temperature",
      significance: "Conductivity increases with temperature",
    },
  ],
  "MgAl₂O₄": [
    {
      property: "Crystal Structure",
      value: "Cubic spinel",
      significance: "Isotropic dielectric properties",
    },
    {
      property: "Dielectric Constant",
      value: "κ ≈ 8-9",
      significance: "Moderate; suitable for many applications",
    },
    {
      property: "Dielectric Loss",
      value: "Low",
      significance: "Improves when combined with MgTiO₃",
    },
    {
      property: "Thermal Stability",
      value: "Excellent",
      significance: "No phase transitions; stable to melting point",
    },
  ],
  "MgTiO₃": [
    {
      property: "Dielectric Constant",
      value: "κ ≈ 14-16 (high)",
      significance:
        "Higher than MgO or Mg₂SiO₄; excellent microwave dielectric",
    },
    {
      property: "Dielectric Loss",
      value: "Low",
      significance: "Suitable for microwave resonators and filters",
    },
    {
      property: "Temperature Coefficient",
      value: "Negative",
      significance: "Can be tuned with dopants",
    },
    {
      property: "Composite Benefit",
      value: "Significant improvement",
      significance: "When added to MgAl₂O₄ or other ceramics",
    },
  ],
  "MgWO₄": [
    {
      property: "Dielectric Constant",
      value: "κ ≈ 10-12",
      significance: "Moderate to high",
    },
    {
      property: "Crystal Structure",
      value: "Monoclinic P2/c wolframite",
      significance:
        "Ambient canonical phase; preparation-specific tetragonal material is kept separate",
    },
    {
      property: "Luminescence",
      value: "Photoluminescent",
      significance: "Relevant for optical applications",
    },
    {
      property: "Electrical Properties",
      value: "Good insulator",
      significance: "Low conductivity",
    },
  ],
};

export const pairProperties: Record<string, PairProperty> = {
  "BiFeO₃-Mg₂SiO₄": {
    contrast:
      "Multiferroic ferroelectric with domain wall conductivity vs. passive low-loss insulator",
    opportunity:
      "Ferroelectric domain walls couple to lattice vibrations at overlapping frequencies; enables polarization-modulated phonon transport",
  },
  "BiVO₄-Mg₂SiO₄": {
    contrast: "Polaron-limited photocatalyst vs. wide-gap insulator",
    opportunity:
      "Overlapping phonon modes couple photoinduced carriers in BiVO₄ to lattice vibrations in Mg₂SiO₄ heterostructures",
  },
  "α-Bi₂O₃-Mg₂SiO₄": {
    contrast: "Topological surface states vs. conventional insulator",
    opportunity:
      "Surface phonon modes in Bi₂O₃ at overlapping frequencies couple to bulk modes in Mg₂SiO₄",
  },
  "Bi₂Te₃-any": {
    contrast:
      "Extreme electron transport anisotropy (~3:1) vs. isotropic Mg compounds",
    opportunity:
      "Heterostructures exploit anisotropic phonon-electron coupling at overlapping frequencies",
  },
};

// Helper to get mode insights for a specific compound at a specific frequency
export function getInsightsForOverlap(
  compound: string,
  freq: number,
): ModeInsight[] {
  const insights = modeInsights[compound] || [];
  return insights.filter(
    (i) => freq >= i.freqRange[0] && freq <= i.freqRange[1],
  );
}
