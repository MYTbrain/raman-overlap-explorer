# Raman Mode Explorer v2 scientific corpus

Schema version: `2.0.0`
Corpus version: `2026-07-22.thz1`
Curation date: `2026-07-22`

## Release policy

- A preset loads only a seed with a `resolved` decision and one or more explicitly enumerated phase-specific materials, experimental Raman modes, and durable evidence records.
- `ambiguous`, `unresolved`, and `excluded-with-reason` decisions remain in curation data and never become comparison results.
- One canonical material ID is reused when the same phase belongs to several collections. A formula or elemental-family seed may resolve to several canonical phases, but those phases remain separate records.
- Peak positions are transcribed as scientific facts. Articles, figures, and complete third-party spectra are not redistributed.
- Missing values remain missing. Relative intensities and electrodynamic numbers are not inferred.
- All 15 Bi × Mg phase records are source-backed. Source-exact Raman sets replace the baseline where verified; retained rounded or incomplete subsets are explicitly marked provisional rather than presented as complete spectra.
- Every active electrodynamic property has a source, method, measurement basis, mechanism, specimen scope, and THz-applicability classification. Older uncited descriptive cards are archival context only.
- A reviewed gap means that no qualifying phase-specific direct-THz or far-infrared property record is active. It is never converted into an invented zero or negative result.

## Release snapshot

The executable registries deterministically assemble the following release inventory:

| Record class                      | Count | Notes                                                                                                                               |
| --------------------------------- | ----: | ----------------------------------------------------------------------------------------------------------------------------------- |
| Canonical material phases         |    42 | 15 corrected Bi/Mg phases plus 27 source-backed neutral-preset/Custom phases                                                        |
| Raman spectra                     |    42 | One phase-specific spectrum record per canonical material                                                                           |
| Raman modes                       |   205 | 118 Bi/Mg modes plus 87 non-legacy scientific-corpus modes; the latter contain 83 experimental and 4 literature-reference AlN modes |
| Evidence sources                  |    91 | Durable publication, database, or archival-repository records in the full catalog                                                   |
| THz/electrodynamic source records |    61 | 45 sources are used by active property records; the remainder support Raman, phase, context, or reviewed-gap decisions              |
| Active electrodynamic properties  |    78 | All are sourced and specimen/condition scoped                                                                                       |
| Material-level THz reviews        |    42 | 22 direct THz; 10 far-infrared; 4 context-only; 6 reviewed gaps                                                                     |

The counts above are read directly from deterministic registries and cross-checked by the catalog and evidence integrity tests; they are not UI-derived summary values.

## Operational records

| Material phase               | Canonical ID                | Raman modes used in seed release (cm⁻¹)                     | Primary evidence                                                                                                                                                                                                                                    |
| ---------------------------- | --------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Diamond-cubic silicon (Si-I) | `mat-silicon-diamond-cubic` | 520.2 ± 0.5                                                 | [Parker, Feldman, and Ashkin, 1967](https://doi.org/10.1103/PhysRev.155.712); phase record [Materials Project mp-149](https://next-gen.materialsproject.org/materials/mp-149)                                                                       |
| Low-temperature α-quartz     | `mat-quartz-alpha`          | 128, 206, 355, 464 (each stored with ±1 rounding allowance) | [RRUFF R040031](https://rruff.info/Quartz/R040031); mode analysis [Etchepare, Merian, and Smetankine, 1974](https://doi.org/10.1063/1.1681287)                                                                                                      |
| Hexagonal close-packed zinc  | `mat-zinc-hcp`              | 71 ± 1 at 300 K                                             | [Bolotin et al., 2001](https://doi.org/10.1134/1.1410613). The integer position is conservatively read from the published temperature-dependence plot and carries an explicit graph-reading allowance.                                              |
| Molecular hydrogen gas       | `mat-hydrogen-gas`          | 4155.253790 ± 0.000010, Q(1) 1–0                            | [Lamperti et al., 2023](https://doi.org/10.1038/s42005-023-01187-z), measured at 303.1 K and extrapolated to zero pressure from 0.05–4 bar spectra; CC BY 4.0.                                                                                      |
| Cubic diamond                | `mat-diamond-cubic`         | 1332 ± 1                                                    | [Krishnan, 1945](https://doi.org/10.1038/155171a0); confirmed phase record [RRUFF R050204](https://rruff.info/all/X05/R050204). The generic `C` seed remains ambiguous, so diamond is available to Custom but is not silently loaded for that seed. |

### Seed 2 phase expansion

All evidence links in this table are publication records. The corpus stores the listed peak positions and bibliographic metadata, not article text or complete third-party spectra.

| Material phase                 | Canonical ID                         | Curated Raman shifts (cm⁻¹)                                                                                 | Primary evidence                                                                                                                                                                                                                                      |
| ------------------------------ | ------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hydrogenated amorphous silicon | `mat-silicon-amorphous-hydrogenated` | broad TO center 480 ± 10; FWHM 70                                                                           | [Lind, Wilson, and Mather, 2011](https://doi.org/10.1002/pssa.201127148)                                                                                                                                                                              |
| α-cristobalite                 | `mat-cristobalite-alpha`             | 421 ± 2                                                                                                     | [Rodgers and Hampton, 2003](https://doi.org/10.1180/0026461036710079)                                                                                                                                                                                 |
| Coesite                        | `mat-coesite-monoclinic`             | 118, 205, 271, 426, 521                                                                                     | [Spray, 2018](https://doi.org/10.1111/maps.12997)                                                                                                                                                                                                     |
| Stishovite                     | `mat-stishovite-tetragonal`          | 231, 589, 753, 967                                                                                          | [Hemley, Mao, and Chao, 1986](https://pubs.usgs.gov/publication/70015657)                                                                                                                                                                             |
| α-Al₂O₃ corundum               | `mat-corundum-alpha`                 | 376, 414, 428, 440, 573, 642, 748                                                                           | [Kadleíková, Breza, and Veselý, 2001](<https://doi.org/10.1016/S0026-2692(01)00087-8>), center of a (0001)-oriented synthetic-sapphire cryostat window after two years at liquid-nitrogen temperature.                                                |
| Wurtzite AlN                   | `mat-aluminum-nitride-wurtzite`      | 611 and 657.4 measured; 248.6, 670.8, 890, and 912 literature-reference values                              | [Wang et al., 2013](https://doi.org/10.1155/2013/103602). The PLD-film experiment directly observed A1(TO) at 611 and E2(high) at 657.4 cm⁻¹; E2(low), E1(TO), A1(LO), and E1(LO) are unstrained-AlN values compiled in the paper's literature table. |
| Wurtzite ZnO                   | `mat-zinc-oxide-wurtzite`            | 437                                                                                                         | [Millot et al., 2010](https://doi.org/10.1063/1.3387843)                                                                                                                                                                                              |
| Sphalerite ZnS                 | `mat-zinc-sulfide-sphalerite`        | 274, 350                                                                                                    | [Cheng et al., 2009](https://doi.org/10.1063/1.3270401)                                                                                                                                                                                               |
| Wurtzite ZnS                   | `mat-zinc-sulfide-wurtzite`          | 274, 350                                                                                                    | [Cheng et al., 2009](https://doi.org/10.1063/1.3270401)                                                                                                                                                                                               |
| Cuprite Cu₂O                   | `mat-copper-oxide-cuprite`           | 218, 527, 623                                                                                               | [Chang et al., 2023](https://doi.org/10.1039/D2QI01977A), an operando Cu₂O-nanostructure study; the features retain their reaction- and specimen-conditioned scope.                                                                                   |
| Tenorite CuO                   | `mat-copper-oxide-tenorite`          | 298, 345, 632                                                                                               | [Raman scattering from cupric oxide, 1989](<https://doi.org/10.1016/0038-1098(89)90457-2>)                                                                                                                                                            |
| β-Ga₂O₃                        | `mat-gallium-oxide-beta`             | 111, 114.8, 144.8, 169.9, 200.2, 320, 346.6, 353.2, 416.2, 474.9 (Ag), 474.9 (Bg), 630, 652.3, 658.3, 766.7 | [Kranert et al., 2016](https://doi.org/10.1038/srep35964)                                                                                                                                                                                             |
| Wurtzite GaN                   | `mat-gallium-nitride-wurtzite`       | 143, 556, 568, 733                                                                                          | [Xi et al., 2019](https://doi.org/10.1039/C9RA01188A)                                                                                                                                                                                                 |
| Hexagonal graphite             | `mat-graphite-hexagonal`             | 1580                                                                                                        | [Nakamizo et al., 1978](<https://doi.org/10.1016/0008-6223(78)90043-X>)                                                                                                                                                                               |
| Hematite α-Fe₂O₃               | `mat-hematite-alpha`                 | 225, 247, 293, 299, 412, 498, 613                                                                           | [Chamritski and Burns, 2005](https://doi.org/10.1021/jp048748h)                                                                                                                                                                                       |
| Magnetite Fe₃O₄                | `mat-magnetite-cubic`                | 193, 306, 538, 668                                                                                          | [Shebanova and Lazor, 2003](<https://doi.org/10.1016/S0022-4596(03)00294-9>)                                                                                                                                                                          |
| Pyrolusite β-MnO₂              | `mat-pyrolusite-beta-mno2`           | 537, 667                                                                                                    | [Villacorta et al., 2019](https://doi.org/10.1039/C9TA05108B)                                                                                                                                                                                         |
| Hausmannite Mn₃O₄              | `mat-hausmannite-mn3o4`              | 289, 315, 370, 477, 660                                                                                     | [Dubey et al., 2015](https://doi.org/10.1039/C5TA03334A)                                                                                                                                                                                              |
| Troilite FeS                   | `mat-iron-sulfide-troilite`          | 218, 285                                                                                                    | [Zhou et al., 2019](https://doi.org/10.1038/s41467-019-08358-z)                                                                                                                                                                                       |
| Mackinawite FeS                | `mat-iron-sulfide-mackinawite`       | 208, 282                                                                                                    | [Bourdoiseau et al., 2008](https://doi.org/10.1016/j.corsci.2008.08.041)                                                                                                                                                                              |
| α-NiS                          | `mat-nickel-sulfide-alpha`           | diagnostic band 238                                                                                         | [Labossière et al., 1998](<https://doi.org/10.1016/S0025-5408(98)00121-4>)                                                                                                                                                                            |
| β-NiS                          | `mat-nickel-sulfide-beta`            | diagnostic band 246                                                                                         | [Labossière et al., 1998](<https://doi.org/10.1016/S0025-5408(98)00121-4>)                                                                                                                                                                            |

## Preset resolution

| Preset     | Count | Resolved canonical materials                                                                                                                  |
| ---------- | ----: | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `12d8ba7d` |    12 | crystalline Si-I; a-Si:H; corundum; wurtzite AlN; hematite; magnetite; α-quartz; α-cristobalite; coesite; stishovite; pyrolusite; hausmannite |
| `499e563f` |     7 | hcp Zn; wurtzite ZnO; sphalerite ZnS; wurtzite ZnS; corundum; wurtzite AlN; H₂ gas                                                            |
| `86a2fa56` |    11 | corundum; wurtzite AlN; cuprite; tenorite; β-Ga₂O₃; wurtzite GaN; hcp Zn; wurtzite ZnO; sphalerite ZnS; wurtzite ZnS; H₂ gas                  |
| `e14f067b` |     9 | crystalline Si-I; a-Si:H; H₂ gas; troilite; mackinawite; hematite; magnetite; α-NiS; β-NiS                                                    |

The seed arrays remain in their supplied order. Every seed has an indexed decision in `collectionSeedCuration`, including a rationale and any supporting source IDs.

Across the 68 seed decisions, 18 are resolved, 3 are ambiguous, 41 remain unresolved, and 6 are excluded with reason. A resolved decision may enumerate more than one phase, which is why the four presets load 39 material memberships while reusing canonical records.

The following boundaries are deliberate:

- `C` remains ambiguous between sourced diamond and graphite candidates; neither is auto-loaded.
- `OSi` remains ambiguous between gas-phase and nonstoichiometric/amorphous interpretations.
- `MgO` remains ambiguous because the legacy peaks are surface-activated while ideal bulk rock-salt MgO is first-order Raman inactive.
- `Fe₂Si` is not mapped to β-FeSi₂: the formulas are not equivalent. Elemental `Ni`, `Fe₂Si`, and the remaining unsourced multi-element seeds stay unresolved.
- Tridymite and amorphous silica are named expansion targets but are not represented until an exact, phase-specific peak set with durable provenance is curated.

## Evidence status and documented limitations

1. The 15 Bi/Mg materials now have phase-specific identity, phase, spectrum, and mode source records. Exact measurement context is retained where available. Alpha- and beta-Bi₂O₃, BiVO₄, and BiFeO₃ retain explicitly provisional or conservative subsets where a complete source-table transcription is not yet justified.
2. The active electrodynamic registry is source-backed. The earlier descriptive cards remain accessible only as historical application context; their uncited numerical values and significance prose are not active scientific evidence.
3. The MgWO₄ discrepancy is resolved without merging phases. The ambient canonical record is monoclinic wolframite, `P2/c`, with 18 modes measured at 293 K in a flux-grown single crystal. The reported tetragonal material is restricted to a separate, preparation-conditioned 600 °C product record.
4. Six phases remain fail-closed reviewed gaps for qualifying direct-THz or far-infrared evidence: β-Bi₂O₃, γ-Bi₂O₃, Bi₂S₃, ambient monoclinic MgWO₄, hcp Zn, and wurtzite ZnS.
5. The located ZnS THz specimen was 96–98% zincblende with only 2–4% wurtzite. Its three active properties are therefore scoped to sphalerite; wurtzite remains a separately documented reviewed gap linked to that source.

## Evidence and methods trail

The in-product **Evidence & Methods** tab provides selected-material, full-corpus, and focused-material scopes. It exposes material provenance, each Raman mode's evidence type and direct source, measurement conditions, active property methods and values, material-level THz review outcomes, curation decisions, and durable source links. The JSON export carries the selected material provenance, THz review records, curation issues, and the closed set of referenced sources.

The research dossiers under `docs/research/` preserve the broader literature review, inclusion and exclusion reasoning, specimen limitations, and source registers used to build the compact executable records.

## Executable source of truth

- `client/src/lib/scientificCorpus.ts` — versioned manifest, source union, five core operational records, full 27-record non-legacy corpus assembly, and documented curation issues.
- `client/src/lib/scientificCorpusExpansion.ts` — 22 additional phase-specific material and Raman records used by the neutral presets.
- `client/src/lib/thzEvidence.ts` — THz source registry, corrected legacy Raman evidence, and active property aggregation.
- `client/src/lib/thzPropertiesLegacy.ts`, `thzPropertiesSemiconductor.ts`, and `thzPropertiesMagnetic.ts` — specimen-scoped active property records.
- `client/src/lib/thzReview.ts` — one deterministic THz evidence-review outcome for every material phase.
- `client/src/lib/collectionPresets.ts` — all 68 seed decisions and preset membership.
- `client/src/lib/materialCatalog.ts` — assembled runtime catalog consumed by the explorer and exports.

`client/src/lib/scientificCorpus.test.ts`, `biMgPreset.test.ts`, and `thzEvidence.test.ts` enforce source resolution, phase separation, corrected legacy spectra, active-property evidence requirements, and complete material-level review coverage.
