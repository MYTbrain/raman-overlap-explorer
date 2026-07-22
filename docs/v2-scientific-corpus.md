# Raman Mode Explorer v2 scientific corpus

Schema version: `2.0.0`  
Corpus version: `2026-07-22.seed1`  
Curation date: `2026-07-22`

## Release policy

- A preset loads only a seed with a `resolved` decision and a phase-specific material, experimental Raman mode, and durable evidence record.
- `ambiguous`, `unresolved`, and `excluded-with-reason` decisions remain in curation data and never become comparison results.
- One canonical material ID is reused when the same phase belongs to several collections.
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

## Preset resolution

| Preset     | Resolved canonical materials                  |
| ---------- | --------------------------------------------- |
| `12d8ba7d` | Diamond-cubic silicon; α-quartz               |
| `499e563f` | Hexagonal zinc; molecular hydrogen gas        |
| `86a2fa56` | Hexagonal zinc; molecular hydrogen gas        |
| `e14f067b` | Diamond-cubic silicon; molecular hydrogen gas |

The seed arrays remain in their supplied order. Every seed has an indexed decision in `collectionSeedCuration`, including a rationale and any supporting source IDs.

## Open data-quality issues

1. The 15 legacy Bi and Mg materials have no mode-level publication IDs or measurement conditions in the accepted repository snapshot. They remain usable for the locked regression preset and are marked `legacy-gap` in the provenance catalog.
2. The legacy descriptive electrodynamic cards do not contain property-level evidence records. Their prose is not promoted to validated structured numerical data by this corpus layer.
3. The legacy MgWO₄ Raman description identifies monoclinic `P2/c` wolframite, while a legacy property card identifies tetragonal scheelite. Both statements remain unchanged and the discrepancy is explicitly open.

The executable source of truth is in `client/src/lib/scientificCorpus.ts`, `client/src/lib/collectionPresets.ts`, and `client/src/lib/materialCatalog.ts`.
