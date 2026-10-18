# CivicGreen interactive demo

## Outcome
Build CivicGreen as a polished, responsive civic-reporting demo based on the supplied PRD. Keep all sample incidents explicitly simulated; do not imply government submission, identity verification, or live city data.

## Pages and workflows
- Replace the template at `/` with the editorial public home: responsive navigation, Chennai civic photograph, dataset-derived snapshot and category counts, three-step explainer, featured reports, category distribution, privacy information, and clear demo disclaimer.
- Add `/explore` with searchable/filterable/sortable reports, selectable Chennai localities, an interactive location visualization linked to the report list, and useful empty/reset states.
- Add `/report` with validation, image preview and removal, category/locality fields, duplicate suggestions, review, create-and-save behavior, and a truthful success state linking to the new report.
- Add `/issues/$id` with report details, only recorded timeline events, suggested routing, and browser-local community actions that distinguish feedback from official status.
- Add `/dashboard` for the current disclosed demo identity, with report and contribution totals and a filterable report list.
- Add `/admin` as a prominently labeled, non-secure demonstration workspace with data-derived metrics, search/filters/sorting, status changes with recorded activity, deterministic priority, and locality/category hotspots.
- Use a shared header, footer, typed data model, central Chennai sample dataset, and shared persistence/derived-data helpers so every view stays consistent.

## Design
Use the PRD's restrained paper, ink, forest, moss, concrete, alert, and amber palette as semantic tokens; Manrope with a sans-serif fallback; thin rules, compact radii, editorial alignment, restrained motion, accessible controls, and mobile-first layouts. Generate relevant Indian urban incident photography and bundle it locally.

## Technical approach
Use the existing TanStack Start routes and React/Tailwind setup. Persist demo reports, administrative status activity, and one-per-browser community feedback in local storage; initialize the common seed dataset when no demo data exists and disclose that it is browser-specific. Keep the location view as a clearly labeled stylized Chennai sample map with fixed neighborhood coordinates and working marker/list selection, avoiding unreliable live-map claims or tiles. Add a small adjacent test for concrete workflow rules, preserve the generated route tree, give each content route unique metadata, and record durable structural choices in `AGENTS.md`.

## Validation
Run relevant tests, verify the live preview's main citizen flow (browse → report → issue details → dashboard) and admin status update, inspect desktop and mobile layouts, and check the latest build/runtime logs. Re-read the project roadmap before reporting completion.
