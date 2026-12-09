# Burgundy workspace

Reference: https://codexrui.com/components/dashboard-v63 (visually inspected December 5, 2026).

The reference uses a floating burgundy sidebar, warm translucent rounded panels, a serif hero heading and pill actions over an interior photograph. These are observed patterns, not extracted exact CSS values. The supplied ZIP contains a compiled saved website, not reusable component source.

## Adaptation

Veille Emploi keeps its vanilla JavaScript architecture and existing account flows. Original CSS uses a warm gradient instead of the reference photograph. The dashboard and applications receive the new hierarchy; shared controls inherit the palette.

Proposed tokens: background #eee4dd, surface #fffaf6, text #35232b, muted #735e67, accent #7b2948, sidebar #512838. Segoe UI/system fonts serve controls; Georgia serves the hero. Panels use 20–28px radii, 15–24px gaps and restrained shadows. These values are implementation choices.

Desktop navigation floats 22px from the edges. At widths below 900px it becomes bottom navigation; dashboard cards stack and metrics retain two columns. Applications use two columns above 1150px. Dark mode and reduced-motion preferences are supported. Opaque panel fallbacks remain available. Glass is limited to dashboard and history cards to avoid trapping form dropdowns in stacking contexts.

Hero counts and alert state derive from account data. No stock photograph, font download or external design runtime is required. The implementation is inspired by the reference rather than a pixel-identical reproduction.

## Motion follow-up

The supplied dashboard-v63 CSS contains a 2.6-second opening sequence with a logo, expanding iris, blur-to-focus headings, 950ms perspective card entrances staggered by 70ms, and spring hover feedback. The initial redesign only supplied a hero fade; version 0.14.1 adapts the missing opening, heading, scroll-reveal and interaction effects in an original dependency-free module. Navigation replays card entrances; the decorative logo intro runs once per page load and yields immediately to interaction. Reduced-motion mode skips JavaScript animation and CSS transitions. Form cards are excluded to preserve dropdown stacking. No reference demo data or unrelated business features are included.
