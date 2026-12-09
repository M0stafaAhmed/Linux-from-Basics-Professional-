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

Only Phase 1 is authorized for implementation now. Existing inaccuracies and thin lessons are not silently rewritten in a structural migration. Edit content/<id>.md, and update content/manifest.json when adding pages. Shared presentation belongs in site/styles.css. Original monolithic reference is recoverable from commit 98c9d12414ec7ab0d9842b836b32c870fc18aa10.
