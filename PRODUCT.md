# Product

<!-- impeccable:product-schema 1 -->

> Interview substitution: the owner asked for uninterrupted work without approval rounds.
> Every fact below comes from the written brief; items marked *(inferred)* are assumptions.

## Platform

web

## Stack

React + TypeScript + Vite, React Router, Three.js via React Three Fiber and Drei, Motion,
Lucide React, plain CSS with custom-property tokens. Static hosting (Cloudflare Pages first).
Pinned by the brief.

## Users

- Primary: the course instructor and jury grading a university frontend final project against a
  published rubric (design fidelity, style guide, pages/i18n, responsive, motion, a11y,
  performance/SEO, release/version control).
- Secondary *(inferred)*: a homeowner-type visitor evaluating what a smart home system could
  feel like, on a phone in the evening or on a desktop.

## Product Purpose

Marketing and demo site for **TENJIKU SOLUTION | Smart Home**, the smart-home line of the
umbrella technology brand TENJIKU SOLUTION. It introduces lighting, climate, energy and
security systems, lists concept devices, and lets visitors operate a simulated home.
Success: a grader can find every rubric item within seconds and the site reads as a
professional technology product.

## Positioning

The home is shown working, not described: a real interactive 3D house whose lights change, and a
control panel simulation whose floor plan responds to the visitor.

## Capabilities and Constraints

- Five pages: Home, Smart Devices, Control Panel, Contact, custom 404.
- TR default, full EN; language switch keeps the current page; choice stored in localStorage.
- No backend, accounts, database or admin. Contact form validates client-side only and must say
  that nothing is sent. Control panel is a labelled demo simulation persisted in localStorage.
- Lighthouse mobile targets: Performance ≥ 80, Accessibility ≥ 90, SEO ≥ 90.

## Brand Commitments

- Names: TENJIKU SOLUTION (umbrella), Smart Home (sub-brand).
- Slogans: "Akıllı yaşam, yeniden tanımlandı." / "Smart Living. Redefined."
- Starting palette: #080B14, #111827, #7C3AED, #22D3EE, #F1F5F9 (may be tuned for contrast).
- Dark, futuristic, premium; controlled neon; night-blue and deep-purple atmosphere.

## Evidence on Hand

None. No customers, installations, ratings, addresses, prices or certifications exist and none
may be invented. Device specs are concept values and must be labelled as such.

## Product Principles

1. Show the mechanism (light, heat, energy, sensing) instead of claiming outcomes.
2. Honesty over polish: every simulation and demo form says what it is.
3. Rubric findability: each grading item is visible without hunting.
4. Restraint: neon is a signal, not wallpaper.

## Accessibility & Inclusion

WCAG 2.2 AA intent: semantic structure, visible focus, keyboard paths (Tab/Enter/Esc), reduced
motion, 44 px targets, text alternatives for the 3D scene.
