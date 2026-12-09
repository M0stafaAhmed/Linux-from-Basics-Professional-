# Linux Administration Reference — Development roadmap

Scope: Linux Admin I → Linux Admin II, with separate authorized security-testing specialization. Baseline: 12 top-level sections, 114 fenced examples (55 administration, 59 specialization), 16 specialist subsections.

| Phase | Deliverable | Acceptance gate |
| --- | --- | --- |
| 1 — Modular architecture | Independent Markdown sources and HTML routes, common shell and navigation | All original examples and prose preserved except link migrations; route graph and Sudoers return links; production build |
| 2 — UI/UX and educational design | Shared visual system, lesson template, mobile navigation, accessible components | Representative lesson and explorer reviewed for desktop/mobile, keyboard navigation and consistency |
| 3 — Linux foundations | Expand OS concepts, filesystem, command line, users/groups/permissions, text and processes | Technical source review, prerequisite sequence, worked examples and knowledge checks |
| 4 — Professional administration | Expand systemd, networking, storage, packages, access, logs, maintenance, backups and troubleshooting | Version/distro context, lab tasks, expected outputs, verification and recovery procedures |
| 5 — Security specialization review | Distinct track boundaries, prerequisites, technical accuracy and authorized lab context | Scope and safety review; separation from core curriculum |
| 6 — Assessment and release validation | Practical tasks, independent checks, accessibility, performance and release verification | Browser and functional regression evidence; owner acceptance |

Phases 1–4 are implemented. Phase 5 expands the 16 existing specialist lessons and their overview, and adds a synthetic evidence capstone. Phase 6 remains planned. Phase 3 expanded foundations. Phase 4 expands professional administration; Phase 5 expands the separate specialization track with bounded labs, evidence criteria and remediation. Edit content/<id>.md, and update content/manifest.json when adding pages. Shared presentation belongs in site/styles.css; optional browser enhancements belong in site/ui.js. The Phase 2 build validates all generated routes, headings and exact rendered command examples. Original monolithic reference is recoverable from commit 98c9d12414ec7ab0d9842b836b32c870fc18aa10.

Phase 5 depth extension: all 16 existing specialist lessons retain their previous text and code blocks and gain advanced technical sections, control matrices or comparative labs, and independent transfer exercises. The specialization overview adds an advanced study sequence; the capstone adds six synthetic evidence records and a separate rubric. Phase 6 remains planned.

Phase 5.2 practical workshop increment: runnable local web authorization chain, concrete request inputs, compiled specimen analysis, disassembly/stripping exercises, scoped service discovery and artifact-backed capstone. Actual exploitation practice beyond the fixture is assigned through dedicated training platforms. No Phase 6 changes.

The practical workshops include a versioned source directory and repeatable verification runner, a local SQL expression/parameter comparison, and a harmless browser script marker versus escaped output. The browser fixture is not a production website test.

Phase 6 implementation: lesson-aligned knowledge checks, cumulative reviews, local score record, practical-capstone links and build-time assessment validation. Release acceptance remains distinct from implementation; browser, accessibility, performance and practical platform gaps must be recorded in release evidence rather than assumed passed.
