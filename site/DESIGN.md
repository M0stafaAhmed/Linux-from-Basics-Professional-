# Phase 2 — UI/UX design contract

Purpose: make a reference library navigable and readable without changing lesson content or asserting learning outcomes.

- Information architecture: course catalog (11 core, 16 specialist sections and their overview), reading workspace, contextual next/previous navigation inside each track, visible links between tool and lesson.
- Shared tokens: dark slate/teal and light slate/teal palettes, semantic text/background/border/focus tokens; system font and monospace command text. Follow system preference initially; a local theme preference is optional.
- Desktop: persistent curriculum rail, single reading column and contextual table of contents. Small screens: native expandable navigation and outline, stacked cards, horizontally scrollable code blocks. No JavaScript required to read or navigate.
- Interaction: title/description filter (not full-text search), explicit copy buttons that copy rendered text only and provide honest feedback, clear keyboard focus, skip links, active page, reduced-motion media rule.
- Sudoers Explorer: shared tokens, typography, theme and header; preserve existing rule fields, examples, exercise, feedback behavior and return links.
- Acceptance: 28 module sources/manifest unchanged; all 30 HTML pages, single H1 per page, all links and old anchors, 114 source examples preserved. Verify actual production build; visually inspect desktop/mobile and keyboard/copy behavior before owner acceptance.

Phase 2 does not revise factual material, add a progress tracker, execute commands, or certify WCAG compliance. Phase 3 remains a separate content expansion.


## Phase 2 refinement — shared family, independent identity

Reference-only inspection of 0xFieldbook at e51f090f71d96724fa36302beb21635e22787bb3: neutral layered surfaces, warm paper light mode, restrained accent use, meaningful section colors, comfortable prose measure and short theme transitions. The Linux adaptation is original: charcoal/parchment, amber with muted cyan/green/lilac topic accents, an original conceptual system-learning map instead of a machine dossier dashboard, and finite animated dependency routes. No Fieldbook CSS, components, SVG, scripts or logos are imported. The map conveys suggested learning order, not observed progress; links are native. Theme motion is an optional short crossfade using browser support, not a requirement; reduced motion and unsupported browsers use an immediate switch. No ongoing background animation, no external assets or new dependencies. Command surfaces follow the selected theme.

Methods: ART-DESIGN-01 (hierarchy, restrained palette, compare alternatives), EDU-INSTR-01 (prerequisite relationships rather than decorative progress), SW-TEST-01 (route integrity, contrast, source preservation). Actual browser visual acceptance remains separate from source/build/HTTP checks.


## Phase 3 curriculum expansion

The foundation area now includes system model, Bash fundamentals and a cumulative capstone. Counts are generated from the manifest and content; earlier numerical baseline values in this document are historical. The Phase 2 visual system is retained. Lessons follow objectives, concepts, worked examples, expected results, independent tasks, answer keys and primary references. The capstone is unprivileged, synthetic and local; no learning-outcome certification is claimed.


## Phase 4 professional administration

Six existing administration modules expanded; four additional operational modules. The shared interface and foundation content remain unchanged. Lessons emphasize evidence-first diagnosis, explicit authorized scope, version-dependent behavior, controlled change, positive/negative checks and recovery. Manager-dependent and privileged VM exercises are distinguished from unprivileged portable labs. The capstone rubric is instructional, not certification.


## Phase 5 security specialization

All existing specialist routes retained; unique subject descriptions, prerequisites, technical models, lab fixtures, evidence and remediation. The new evidence capstone applies confirmed/hypothetical/blocked reasoning. Original tool-only examples remain in Git history; examples that require intrusive live activity are replaced with bounded local demonstrations or owner-approved review workflows. Core curriculum, shared visual assets and Sudoers tool unchanged. Platform-specific acceptance remains separate from local exercises.

## Phase 6 assessment interface

Native fieldsets/radio labels, explicit check/retry buttons, textual feedback and live score announcements; answer disclosures remain accessible without JavaScript. The shared theme and responsive layout are retained. The latest complete score per quiz is optional browser-local storage; reset does not erase it, the assessment center can clear its own key. No account or server grading. The assessment center is an additional route, not a curriculum module. Scores do not mark practical lab completion or certification.
