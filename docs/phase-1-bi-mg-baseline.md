# Phase 1: Bi × Mg regression baseline

Baseline source commit: `c1f2defe34c1ef41b3aa183ea3d0916a461917fc`

Recorded before the generic comparison refactor. These values are contractual regression fixtures for the preserved Bi × Mg preset.

## Corpus totals

| Group | Material phases | Raman modes |
| --- | ---: | ---: |
| Bi | 8 | 44 |
| Mg | 7 | 38 |
| Total | 15 | 82 |

At the default inclusive tolerance of ±15 cm⁻¹, the implementation returns 56 mode-pair matches across 32 non-empty material pairs.

## Rectangular overlap matrix

| Bi \ Mg | MgCO₃ | MgSO₄·7H₂O | Mg₂SiO₄ | MgAl₂O₄ | MgTiO₃ | MgWO₄ | MgO |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| α-Bi₂O₃ | 1 | 2 | 3 | 1 | 3 | 1 | 2 |
| β-Bi₂O₃ | 0 | 0 | 2 | 1 | 1 | 0 | 0 |
| γ-Bi₂O₃ | 1 | 2 | 3 | 0 | 1 | 1 | 2 |
| BiVO₄ | 2 | 1 | 4 | 0 | 2 | 2 | 1 |
| BiFeO₃ | 1 | 2 | 5 | 1 | 2 | 1 | 1 |
| Bi₂S₃ | 0 | 0 | 2 | 0 | 1 | 0 | 0 |
| Bi₂Te₃ | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Bi₂Se₃ | 0 | 0 | 1 | 0 | 0 | 0 | 0 |

Tolerance boundary counts are `0 → 2`, `13 → 54`, `14 → 56`, `15 → 56`, and `16 → 58`. The largest accepted separation at the default tolerance is 14 cm⁻¹.

## Deterministic fingerprints

- Full corpus JSON SHA-256: `c6c16a090db58622a6ccc8d7fd4e0b7e694a98bbef1c67ebddbb907a5d8e7581`
- Canonical full match-set SHA-256: `fbaa2c6fe17518a178d1985616d92b3fcbc75dbc22509a5a5095fa7f18398c61`
- Default CSV SHA-256: `fec4c32d97eb28bd076113330646e43f7691554ee0f889e0d975f9ddd634baf7`

The match-set fingerprint is computed by serializing every complete match object, sorting the serialized strings, joining them with line feeds, and hashing the resulting UTF-8 bytes.

## Baseline verification

- `pnpm check`: passed.
- `pnpm build`: passed. The original build reports undefined optional analytics placeholders and an 825.76 kB JavaScript chunk warning.
- Vitest: no project-owned tests existed before this phase.
- Live deployment reference on 2026-07-22: the page rendered only the hosting badge and no application interface; the repository remains the source of truth.

## Behavior retained by the preset

- Exhaustive Bi-mode × Mg-mode comparison with inclusive tolerance.
- Signed difference is Bi shift minus Mg shift; the absolute difference drives matching.
- The rectangular Bi-row/Mg-column matrix and existing color semantics.
- Existing spectral, scatter, table, electrodynamic, CSV, JSON, offline HTML, and print surfaces.

Known pre-refactor issue: a valid filter with zero results causes the scatter, table, and electrodynamic tabs to fall back to the complete match set, while exports correctly remain empty. The generic session integration must remove this inconsistency.
