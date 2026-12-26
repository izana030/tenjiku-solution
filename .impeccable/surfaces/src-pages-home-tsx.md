---
version: 1
slug: "src-pages-home-tsx"
primary_target: "src/pages/Home.tsx"
related_targets: ["src/pages/Devices.tsx","src/pages/Dashboard.tsx"]
---

Scope: whole site (home is Persuade; devices/control panel are Operate; contact Operate; 404).
Audience/job: grader and evaluating visitor; primary action = open the control panel simulation.

## Direction contract

THESIS: The house at night is the interface. Refuse the category default of a stock-photo hero over a row of icon cards; the first thing a visitor touches is the lit house itself, and every later page reuses its architectural plan language.

OWN-WORLD: Night-blue ground #080B14 with #111827 slabs; architectural plan linework (1px hairlines, tick marks, dimension lines) in slate; warm lamp light (#FCD9A0) is the only "on" glow for lighting; purple #7C3AED marks the user's action and active state; cyan #22D3EE marks sensing and live data. Wide geometric display face (Unbounded), humanist sans body (Figtree), mono only for measurements.

STORY: The visitor sees a modern house lit at night, switches it to night mode and watches it change, understands the four systems through small working instruments, browses concept devices, then runs the simulated home on a floor plan.

FIRST VIEWPORT: Full-bleed 3D house occupying the viewport; slogan set large bottom-left over the scene on 12-col grid (cols 1-6); scene mode control (Home / Night / Off) as a segmented control bottom-right; primary CTA "Open control panel" beside the slogan; drag hint.

FORM: Architectural night model + plan drawing; seed: none (pinned) — "Fütüristik, özgün, premium, koyu temalı bir akıllı ev deneyimi", "Gece mavisi ve koyu mor atmosfer", "Kontrollü neon ışıklar", "Ana sayfanın en dikkat çekici bölümü gerçek, interaktif bir Three.js sahnesi olsun".

Signature interaction: clicking rooms on the floor plan toggles their lamps (control panel); scene mode switch relights the 3D house (home). Motion grammar: exponential ease-out, light fades rather than moves.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
