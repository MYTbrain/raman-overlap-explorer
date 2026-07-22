# Raman Mode Overlap Explorer — Design Brainstorm

## Three Stylistic Approaches

### Approach 1 — "Dark Lab"
A dark-mode scientific instrument aesthetic. Deep charcoal backgrounds with neon-cyan and amber accents. Feels like a real spectroscopy software interface.
**Probability:** 0.07

### Approach 2 — "Scientific Journal"
Clean white/off-white with ink-dark typography, teal-green accent, and structured data tables. Mimics the aesthetic of a premium academic paper or Nature journal visualization.
**Probability:** 0.04

### Approach 3 — "Spectral Gradient"
A light-mode dashboard with a sophisticated warm-slate palette. Uses spectral color gradients (violet → red) to represent frequency ranges, giving the interface a visual metaphor grounded in the physics of light.
**Probability:** 0.08

---

## Selected Approach: "Dark Lab" (Probability 0.07)

### Design Movement
Scientific Instrument UI — inspired by high-end spectroscopy software (e.g., Renishaw WiRE, HORIBA LabSpec), combined with modern data dashboard aesthetics.

### Core Principles
1. **Data-first hierarchy**: Every visual element serves the data; decoration is minimal but purposeful.
2. **Contrast-driven legibility**: Dark backgrounds with high-contrast accent colors ensure readability of dense scientific data.
3. **Spectral metaphor**: Color coding maps to the electromagnetic spectrum — violet/blue for low-frequency modes, amber/orange for mid-range, red for high-frequency.
4. **Precision typography**: Monospace for frequency values, serif for compound names, sans-serif for UI chrome.

### Color Philosophy
- Background: `oklch(0.12 0.01 250)` — deep blue-charcoal, not pure black
- Surface: `oklch(0.17 0.01 250)` — slightly lighter card surfaces
- Primary accent: `oklch(0.75 0.18 195)` — cyan-teal, like a laser line
- Secondary accent: `oklch(0.75 0.15 55)` — warm amber for bismuth
- Tertiary accent: `oklch(0.65 0.18 145)` — green for magnesium
- Overlap highlight: `oklch(0.80 0.20 25)` — coral-orange for overlap zones
- Text: `oklch(0.92 0.005 250)` — near-white with slight blue tint

### Layout Paradigm
Asymmetric dashboard: fixed left sidebar for compound selection/filtering, main content area with stacked visualization panels. No centered hero — the data IS the hero.

### Signature Elements
1. **Spectral bar visualization**: Horizontal frequency axis (0–1200 cm⁻¹) with compound modes shown as vertical lines, colored by compound family, with overlap zones highlighted in coral.
2. **Overlap matrix heatmap**: A grid showing bismuth compounds (rows) vs. magnesium compounds (columns), colored by number of overlapping modes.
3. **Monospace frequency badges**: Frequency values displayed in `font-mono` with a subtle glow effect.

### Interaction Philosophy
- Hover on any mode line → tooltip with compound name, frequency, symmetry, and assignment
- Click on overlap matrix cell → filters the mode list to show only that pair
- Filter controls in sidebar update all visualizations simultaneously

### Animation
- Mode lines enter with a stagger animation (left to right, 20ms delay each)
- Overlap highlights pulse gently on first load
- Panel transitions: 200ms ease-out fade + slight vertical translate

### Typography System
- Display/headings: `IBM Plex Serif` — authoritative, scientific
- UI labels/body: `IBM Plex Sans` — clean, technical
- Data values: `IBM Plex Mono` — precise, machine-readable
- Scale: 12px captions → 14px body → 18px section heads → 28px page title

### Brand Essence
A precision research tool for materials scientists — where spectroscopy data meets modern visualization. Rigorous, elegant, illuminating.

**Personality adjectives:** Precise, Illuminating, Authoritative

### Brand Voice
Headlines are declarative and data-driven. No marketing fluff.
- Example headline: "56 Raman Mode Overlaps Identified Across 15 Compound Pairs"
- Example CTA: "Explore Overlap Pairs →"
- Banned phrases: "Welcome to", "Get started", "Discover"

### Wordmark & Logo
A stylized spectral peak icon — a sharp Gaussian curve in cyan on a dark background, representing a Raman peak. Used as favicon and header mark.

### Signature Brand Color
Cyan-teal `oklch(0.75 0.18 195)` — the color of a laser line in a dark lab.

---

## Style Decisions
- Use IBM Plex font family throughout (Serif for headings, Sans for body, Mono for data)
- Spectral color gradient for frequency axis: violet (50 cm⁻¹) → cyan (400 cm⁻¹) → green (700 cm⁻¹) → amber (1000 cm⁻¹)
- Overlap zones rendered as semi-transparent coral bands on the frequency axis
- All frequency values in monospace with 1 decimal place
- Compound cards use a subtle left border in the compound's family color (cyan for Bi, green for Mg)
