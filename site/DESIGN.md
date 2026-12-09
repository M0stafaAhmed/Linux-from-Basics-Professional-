# Phase 2 — UI/UX design contract

Purpose: make a reference library navigable and readable without changing lesson content or asserting learning outcomes.

- Information architecture: course catalog (11 core, 16 specialist sections and their overview), reading workspace, contextual next/previous navigation inside each track, visible links between tool and lesson.
- Shared tokens: dark slate/teal and light slate/teal palettes, semantic text/background/border/focus tokens; system font and monospace command text. Follow system preference initially; a local theme preference is optional.
- Desktop: persistent curriculum rail, single reading column and contextual table of contents. Small screens: native expandable navigation and outline, stacked cards, horizontally scrollable code blocks. No JavaScript required to read or navigate.
- Interaction: title/description filter (not full-text search), explicit copy buttons that copy rendered text only and provide honest feedback, clear keyboard focus, skip links, active page, reduced-motion media rule.
- Sudoers Explorer: shared tokens, typography, theme and header; preserve existing rule fields, examples, exercise, feedback behavior and return links.
- Acceptance: 28 module sources/manifest unchanged; all 30 HTML pages, single H1 per page, all links and old anchors, 114 source examples preserved. Verify actual production build; visually inspect desktop/mobile and keyboard/copy behavior before owner acceptance.

Phase 2 does not revise factual material, add a progress tracker, execute commands, or certify WCAG compliance. Phase 3 remains a separate content expansion.
