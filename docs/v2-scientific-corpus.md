# Raman Mode Explorer v2 scientific corpus

Schema version: `2.0.0`
Corpus version: `2026-07-22.seed2`
Curation date: `2026-07-22`

## Release policy

- A preset loads only a seed with a `resolved` decision and one or more explicitly enumerated phase-specific materials, experimental Raman modes, and durable evidence records.
- `ambiguous`, `unresolved`, and `excluded-with-reason` decisions remain in curation data and never become comparison results.
- One canonical material ID is reused when the same phase belongs to several collections. A formula or elemental-family seed may resolve to several canonical phases, but those phases remain separate records.
- Peak positions are transcribed as scientific facts. Articles, figures, and complete third-party spectra are not redistributed.
- Missing values remain missing. Relative intensities and electrodynamic numbers are not inferred.
- The accepted Bi × Mg data is preserved unchanged and is marked as a legacy provenance gap until its source publications and measurement conditions are recovered.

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

| Material phase                 | Canonical ID                         | Curated Raman shifts (cm⁻¹)                                                                                 | Primary evidence                                                                             |
| ------------------------------ | ------------------------------------ | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Hydrogenated amorphous silicon | `mat-silicon-amorphous-hydrogenated` | broad TO center 480 ± 10; FWHM 70                                                                           | [Lind, Wilson, and Mather, 2011](https://doi.org/10.1002/pssa.201127148)                     |
| α-cristobalite                 | `mat-cristobalite-alpha`             | 421 ± 2                                                                                                     | [Rodgers and Hampton, 2003](https://doi.org/10.1180/0026461036710079)                        |
| Coesite                        | `mat-coesite-monoclinic`             | 118, 205, 271, 426, 521                                                                                     | [Spray, 2018](https://doi.org/10.1111/maps.12997)                                            |
| Stishovite                     | `mat-stishovite-tetragonal`          | 231, 589, 753, 967                                                                                          | [Hemley, Mao, and Chao, 1986](https://pubs.usgs.gov/publication/70015657)                    |
| α-Al₂O₃ corundum               | `mat-corundum-alpha`                 | 378, 418, 432, 451, 578, 645, 751                                                                           | [Raman spectra of synthetic sapphire, 2002](<https://doi.org/10.1016/S0026-2692(01)00087-8>) |
| Wurtzite AlN                   | `mat-aluminum-nitride-wurtzite`      | 248.6, 611, 657.4, 670.8, 890, 912                                                                          | [Wang et al., 2013](https://doi.org/10.1155/2013/103602)                                     |
| Wurtzite ZnO                   | `mat-zinc-oxide-wurtzite`            | 437                                                                                                         | [Millot et al., 2010](https://doi.org/10.1063/1.3387843)                                     |
| Sphalerite ZnS                 | `mat-zinc-sulfide-sphalerite`        | 274, 350                                                                                                    | [Cheng et al., 2009](https://doi.org/10.1063/1.3270401)                                      |
| Wurtzite ZnS                   | `mat-zinc-sulfide-wurtzite`          | 274, 350                                                                                                    | [Cheng et al., 2009](https://doi.org/10.1063/1.3270401)                                      |
| Cuprite Cu₂O                   | `mat-copper-oxide-cuprite`           | 218, 527, 623                                                                                               | [Qin et al., 2022](https://doi.org/10.1039/D2QI01977A)                                       |
| Tenorite CuO                   | `mat-copper-oxide-tenorite`          | 298, 345, 632                                                                                               | [Raman scattering from cupric oxide, 1989](<https://doi.org/10.1016/0038-1098(89)90457-2>)   |
| β-Ga₂O₃                        | `mat-gallium-oxide-beta`             | 111, 114.8, 144.8, 169.9, 200.2, 320, 346.6, 353.2, 416.2, 474.9 (Ag), 474.9 (Bg), 630, 652.3, 658.3, 766.7 | [Kranert et al., 2016](https://doi.org/10.1038/srep35964)                                    |
| Wurtzite GaN                   | `mat-gallium-nitride-wurtzite`       | 143, 556, 568, 733                                                                                          | [Xi et al., 2019](https://doi.org/10.1039/C9RA01188A)                                        |
| Hexagonal graphite             | `mat-graphite-hexagonal`             | 1580                                                                                                        | [Nakamizo et al., 1978](<https://doi.org/10.1016/0008-6223(78)90043-X>)                      |
| Hematite α-Fe₂O₃               | `mat-hematite-alpha`                 | 225, 247, 293, 299, 412, 498, 613                                                                           | [Chamritski and Burns, 2005](https://doi.org/10.1021/jp048748h)                              |
| Magnetite Fe₃O₄                | `mat-magnetite-cubic`                | 193, 306, 538, 668                                                                                          | [Shebanova and Lazor, 2003](<https://doi.org/10.1016/S0022-4596(03)00294-9>)                 |
| Pyrolusite β-MnO₂              | `mat-pyrolusite-beta-mno2`           | 537, 667                                                                                                    | [Villacorta et al., 2019](https://doi.org/10.1039/C9TA05108B)                                |
| Hausmannite Mn₃O₄              | `mat-hausmannite-mn3o4`              | 289, 315, 370, 477, 660                                                                                     | [Dubey et al., 2015](https://doi.org/10.1039/C5TA03334A)                                     |
| Troilite FeS                   | `mat-iron-sulfide-troilite`          | 218, 285                                                                                                    | [Zhou et al., 2019](https://doi.org/10.1038/s41467-019-08358-z)                              |
| Mackinawite FeS                | `mat-iron-sulfide-mackinawite`       | 208, 282                                                                                                    | [Bourdoiseau et al., 2008](https://doi.org/10.1016/j.corsci.2008.08.041)                     |
| α-NiS                          | `mat-nickel-sulfide-alpha`           | diagnostic band 238                                                                                         | [Labossière et al., 1998](<https://doi.org/10.1016/S0025-5408(98)00121-4>)                   |
| β-NiS                          | `mat-nickel-sulfide-beta`            | diagnostic band 246                                                                                         | [Labossière et al., 1998](<https://doi.org/10.1016/S0025-5408(98)00121-4>)                   |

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

## Open data-quality issues

1. The 15 legacy Bi and Mg materials have no mode-level publication IDs or measurement conditions in the accepted repository snapshot. They remain usable for the locked regression preset and are marked `legacy-gap` in the provenance catalog.
2. The legacy descriptive electrodynamic cards do not contain property-level evidence records. Their prose is not promoted to validated structured numerical data by this corpus layer.
3. The legacy MgWO₄ Raman description identifies monoclinic `P2/c` wolframite, while a legacy property card identifies tetragonal scheelite. Both statements remain unchanged and the discrepancy is explicitly open.

The executable source of truth is in `client/src/lib/scientificCorpus.ts`, `client/src/lib/collectionPresets.ts`, and `client/src/lib/materialCatalog.ts`.
