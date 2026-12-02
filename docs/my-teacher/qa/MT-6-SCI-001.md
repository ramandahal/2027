# Grade 6 Science 01 — implementation and QA handoff

Contributor: Codex. Task: MT-6-SCI-001. Date: 2026-12-01 (America/New_York).
Branch: `ai/codex/MT-6-SCI-001`.
Base: `2436322b7cea789b26e0edf3ca95873c8f701bc6`.
Status: **coded; automated logic checks passed; browser and independent review pending; not approved or deployed**.
The owner's current instruction, “work on grade 6 science,” assigns this lesson despite the older queue naming Kindergarten as active. No subsequent lesson is advanced.

## Scope and owned paths
- `site/my-teacher/lessons/MT-6-SCI-001.html`
- `site/my-teacher/lessons/mt-6-sci-001/{app.js,core.js,style.css,worksheet.html}`
- One additive catalog entry in `site/my-teacher/index.html`; preserve other contributors' entries during integration.
- This QA record, the lesson's proposed registry record, and its Node test.

The existing v0.1.0 draft and its library copy are preserved. Other lessons and the common learning engine are unchanged. Registry, project status, queue, changelog, and the general handoff remain for the integrator to reconcile on merge as AGENTS.md requests.

## Implemented experience
Six stages: Learn, Observe, Explore, Practice, Demonstrate, Master. Original SVG cutaway schematics with labels and accessible descriptions. Typical animal and photosynthetic plant models; eight structure cards, select-and-place construction, optional drag-and-drop, location validation, undo (30-step history), reset, labels, and hints. Invalid construction leaves the model unchanged. Type change confirms before clearing a constructed model.

Qualitative impairment simulator: four animal functions and five plant functions, prediction before reveal, reset, and combined effects. No numerical survival estimate. Ten practice questions have immediate feedback and hints. Two independent forms require a fresh construction plus seven questions; every competency must pass in one submission. Feedback is withheld until submission. After failure, two correct guided practice answers unlock the alternate form. The finite bank alternates A/B, so long-term retesting can repeat a previously seen form; it is not a secure or psychometrically validated exam.

Anonymous lesson passport: versioned namespace `my-teacher:MT-6-SCI-001:0.2.0`, strict schema, 16 KB import limit, replacement confirmation, export, reset, memory fallback, certificate print/save-PDF, earned model exhibit. Imported records are explicitly self-reported. The existing shared engine accepts only Kindergarten and generates a counting certificate; this lesson uses an isolated adapter to avoid changing other open PRs. A unified cross-lesson passport remains an integration task. Partial progress reflects the most recent attempt; once earned, mastery is retained until reset or confirmed import.

TV text mode, reduced-motion styling, semantic native controls, visible focus, optional local English speech voice with visible text and stop control, and printable investigation with teacher discussion key. No required text entry, microphone, account, external asset, API call, or AI connection. Optional copyable AI tutor prompt includes parent/teacher approval, age eligibility, privacy, verification, and hints-before-answers guidance.

## Curriculum verification and boundaries
Authoritative pages checked 2026-12-01:
- https://www.nextgenscience.org/pe/ms-ls1-2-molecules-organisms-structures-and-processes
- https://www.nextgenscience.org/pe/ms-ls1-1-molecules-organisms-structures-and-processes
- https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells

MS-LS1-2 is a middle-school grade-band expectation, not a nationally mandated Grade 6 placement. The lesson develops a model, relates parts to whole-cell functions, and examines membrane exchange versus wall support. Assessments avoid biochemical mechanisms. Ribosomes, cytoplasm, and vacuole construction extend the core scope; ribosome biochemistry is not required. MS-LS1-1 is introductory/partial only: a drawing cannot replace a specimen-based investigation. No microscopy photographs are supplied or misrepresented. Teacher-led prepared-slide work is optional and must be assessed separately.

Accuracy decisions: plant cells also use mitochondria; not all plant cells have chloroplasts; typical eukaryotic models do not cover bacteria or all specialized cells; the nucleus contains most, not all, genetic information; cytoplasm is a region, not a floating organelle; vacuoles are not claimed to be wholly absent in animals; impaired respiration does not imply zero energy production. Schematic scale, quantities, colors, and positions are explicitly limited. All figures are original code-generated schematics; no third-party image licensing dependency.

## Executed checks
Environment: managed Linux, Node v24.22.3, no browser result claimed.
Command: `node --test tests/mt-6-sci-001.test.cjs`.
Expected and actual: 5 suites/tests passed, 0 failed.
1. All structure/type/location combinations; invalid structure rejected.
2. Both complete models; every missing or misplaced structure, and extra parts, rejected.
3. All 16 animal + 32 plant impairment combinations.
4. Both correct mastery forms pass; each individual incorrect question, absent answers, and incomplete model prevent mastery. Missing competency cannot be averaged away.
5. Valid passport round trips; malformed schema, wrong lesson/version, inconsistent mastery, string booleans, unknown fields, and prototype-key payload rejected.

`node --check` passed for app.js and core.js. Static HTML checks validate IDs, script/CSS/worksheet dependencies, six stages, and no remote script/style/image requests. These checks do not establish browser behavior or WCAG compliance.

## Browser testing blocked
`sites-preview start /workspace/scratch/bc37e3663fdf/grade6` returned “a preview is active … lock acquisition failed because the operation would block.” `sites-preview status` showed an existing preview. It was not stopped or replaced to avoid disrupting another task. No alternate server or browser-control route was substituted. Desktop, mobile, keyboard, TV, printing, voice playback, download/import UI, persistence/reload, storage-denied UI, clipboard, drag-and-drop, and screen-reader checks remain **not tested**.

## Required next review
Run the lesson from `site/my-teacher/lessons/MT-6-SCI-001.html`, preserving its relative asset folder, or enter through the Grade 6 Science catalog card. It has no fetch-dependent assets and can be opened from a local folder.

- Desktop and 390px viewport: every stage/control, no clipping or diagram overlap; keyboard and touch equivalence.
- Build complete animal and plant models; wrong zones/types, duplicate placement, undo, reset, labels, cancel/accept switch.
- Single/multiple faults, prediction reset after changing input, empty prediction guard, restore.
- Failed mastery cannot award; guided remediation unlocks alternate form; correct forms award all four competencies, museum and certificate; repeat failure after award preserves earned mastery.
- Export/import valid and invalid files; cancel replacement; files above 16 KB; reset isolation; reload; browser storage denied. Confirm no unrelated localStorage keys change.
- Print worksheet and certificate; local voice availability and stop; clipboard-denied fallback; TV/reduced motion; browser console/network audit.
- Independent science/pedagogy review, then founder approval for merge/release. No approval claimed and no Hostinger publication performed.
