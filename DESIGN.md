---
name: TENJIKU SOLUTION Smart Home — Night Plan
source: derived from the shipped build (src/styles/tokens.css and component CSS)
---

# Design system: Night Plan

The house at night is the interface. A night-blue ground, architectural plan linework and three
colour roles with fixed meanings. Full Photoshop-level detail lives in `docs/DESIGN-GUIDE.md`.

## Colour roles

| Role | Token | Value |
|---|---|---|
| Ground | `--color-bg` | `#080B14` |
| Footer ground | `--color-bg-deep` | `#05070D` |
| Surface | `--color-surface` | `#111827` |
| Surface hover / pressed | `--color-surface-2` / `-3` | `#172033` / `#1E293B` |
| Hairline / control line / plan line | `--color-line` / `-strong` / `--color-plan` | `#1F2A3D` / `#2E3B54` / `#3B4A66` |
| Text / muted / subtle | `--color-text` / `-muted` / `-subtle` | `#F1F5F9` / `#A3B0C2` / `#8190A5` |
| Action (fill) | `--color-violet` | `#7C3AED` (hover `#8B4CF6`, press `#6D28D9`) |
| Action as text | `--color-violet-text` | `#B79CFF` |
| Sensing, live data, focus | `--color-cyan` | `#22D3EE` |
| Light on | `--color-lamp` | `#FCD9A0` |
| Status | success / warning / danger | `#4ADE80` / `#FBBF24` / `#F87171` |

Rules: lamp colour only means "a light is on"; violet only marks the user's action or selection;
cyan only marks sensing, live data and keyboard focus. Neon is a signal, never wallpaper.

## Type

Unbounded Variable (display, 300–400; logo 600), Figtree Variable (UI and body), JetBrains Mono
(measurements only). Scale 390 / 768 / 1440: display 40/56/76, h1 34/44/56, h2 28/34/42,
h3 20/22/24, lead 18/19/20, body 16, small 14, micro 12. Line height 1.08 display, 1.18 headings,
1.6 body.

## Space, grid, shape, depth, motion

- Space: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Grid: 12 × 88 px, 24 gutter, 60 margin at 1440; 8 cols / 16 gutter / 40 margin at 768;
  4 cols / 16 gutter / 20 margin at 390. Container 1320.
- Radius: 4 · 8 (inputs) · 12 (notes) · 20 (cards, panels) · pill (buttons, chips).
- Borders 1 px everywhere; plan outer wall 4 px.
- Shadows always offset and blurred (`--shadow-1`, `--shadow-2`, `--shadow-violet`).
- Motion: `cubic-bezier(0.16, 1, 0.3, 1)`, 160 / 240 / 420 / 700 ms; light fades rather than moves.

## Components

Button (primary / secondary / ghost; md 44, lg 52), Card / panel (r 20), FormField (48 px controls,
cyan focus, danger error state), Switch (46 × 26), segmented control, filter chip (44 px),
DeviceCard with drafting-surface art tile, StatusPill (dot + word + detail), FloorPlan
(interactive rooms), EnergyChart (single series, real-pixel drawing, table view), Header, Footer,
Navigation, LanguageSwitcher.

## Imagery

All rasters are renders of the project's own Three.js scenes (render-lab/): catalogue products on a
shared navy studio sweep, night interiors with warm practical lights, and a top-down architectural
plan (night base + lit layer). Moonlight is cool (#D6DCFF), lamps warm (#FFC583–#FFD9A6).

## Signature surfaces

- Home hero: full-viewport procedural luxury villa; Home / Night / Off relights the scene.
- Home instruments: brightness cross-fades the night/lit living room; thermostat dial on the rendered face.
- Control panel: tap rooms on the realistic plan; device states appear on the plan.
- 404: the same plan with the missing room covered and outlined dashed.
