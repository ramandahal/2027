# The Wonderful World of Volume
MT-5-MATH-001 | Cycle 001, lesson 011 | Grade 5 (ages 10–11) | Master Skill V1.0 | draft 0.1.0
Reconstructed from prior conversation designs. Design review and founder approval pending; not implemented, tested or released.

## Outcomes and standards
Count unit cubes, relate layers to multiplication, calculate rectangular prism volume, find missing dimensions and add volumes of disjoint rectangular prisms. Proposed Common Core 5.MD.C.3 (unit cubes), 5.MD.C.4 (counting cubes), 5.MD.C.5a–c (formula and additive volume). Authoritative verification pending: https://www.thecorestandards.org/Math/Content/5/MD/ . Missing dimensions are extension practice, not a claim of additional standards coverage.
Prerequisites: multiplication, area, rectangular shapes. Vocabulary: volume, unit cube, cubic unit, base area, layer, rectangular prism.

## Learn · Build · Discover · Enjoy · Master
Core 25 minutes, independent assessment 10 minutes, optional exploration 15 minutes. Opening Hatsumon (3 min): a warehouse needs three differently shaped boxes holding exactly 24 identical cubes. How can we design them? Predict before showing formulas.
Kikan-shido (6 min): build and count a 4 by 3 base; stack two layers. Ask what each number represents. Offer optional counting highlights, not automatic answers. Neriage (5 min): compare counting every cube, counting layers, and multiplying dimensions. Bansho: show model, 12+12=24, 4×3×2=24, and units together. Explicit teaching: one unit cube has volume one cubic unit; area uses square units. Same volume does not imply same shape or surface area.
Monozukuri (6 min): construct three unique equal-volume prisms, then build a composite warehouse. Kaizen (5 min): revise errors and explain a more efficient counting strategy. Jugyo Kenkyu: reviewer records misconceptions using synthetic test cases, revises prompts in a new version, preserves prior draft.
Guided: dimensions 1–4, layer highlights, spoken and written instructions, worked 2×3×2 example. Independent: 1–6 dimensions, prediction before reveal. Advanced: missing dimension, multiple decompositions and equal volume/different surface area. Use optional real cubes with adult supervision as needed; virtual evidence labeled as such.

## Interaction contract
Volume lab: integer L,W,H each 1–6; default 4,3,2. Render exactly L*W*H cubes in an accessible isometric view, with layer isolation and text equivalent. Base count L*W, volume L*W*H. Prediction field uses numeric keypad/buttons; reveal only after submit in challenge mode. Save unique 24-volume shapes using sorted dimension triple; valid triples in range are 1×4×6, 2×2×6, 2×3×4. Rotation does not count as a new shape. On incorrect prediction explain layers and units; retry with changed dimensions. Undo/reset. /manipulate /livechange /assemble /disassemble /measure /predict.
Composite lab: base L×3×1, L=2–6; top 2×1×H, H=1–4, placed at x=0,1; y=0; z=1..H above base. Total 3L+2H, no overlapping cubes. Separate colors and patterns, labels, split/reassemble view, learner prediction. Example L=5,H=2 gives 15+4=19. Explain why overlapping volumes cannot simply be added. Optional alternate partition of occupied cells must be disjoint and cover all cells.
Real-world missions: packing 24 identical boxes; storage crate 5×4×3 cm (60 cm³); miniature building base 5×3×1 and upper 2×1×2 (19 cubic units). Distinguish ideal internal dimensions from real packaging thickness.
UI: large buttons, keyboard and touch equivalents, no drag-only tasks, focus indicators, accessible status announcements, reduced motion, optional built-in English narration with text fallback, mute, no microphone. Responsive desktop/mobile/TV; offline assets and no external calls. Review uploaded 3D geometry candidate for accuracy and rights before inclusion; use generated geometric SVG as reliable fallback. No internal instructions in visitor UI.

## Independent mastery
No hints during scored attempts; feedback after submission. Four competencies must each pass; no averaging away failures. Knowledge: both items correct. Application: both items correct including construction. Problem solving: both items correct. Reflection: both reasoning selections correct. Form A:
- K1: 4 layers of 6 cubes = 24 cubic units (not 10 or 24 square units). K2: volume unit for cm dimensions is cm³ (not cm² or cm).
- A1: 5×4×3 = 60 cm³. A2: build 24 cubes with dimensions 2,3,4 or any permitted equivalent triple; validate actual dimensions and count.
- P1: volume 48, base area 12, height 4. P2: disjoint volumes 30 and 12 sum to 42 cubic units.
- R1: equal volume different shapes because equal numbers of equal-sized cubes, not equal heights. R2: overlapping parts must not be counted twice, not simply added regardless of overlap.
Form B:
- K1: 3 layers of 8 =24 cubic units. K2: meter dimensions yield m³.
- A1: 6×3×2 =36 m³. A2: independently construct 36 cubes with all dimensions 1–6 (e.g. 2×3×6).
- P1: V=60, base area=15, height=4. P2: separate volumes 18 and 20 sum to 38.
- R1: rotating a prism preserves cube count. R2: base area counts square units per layer and height counts layers; their product measures cubic units.
Use plausible distractors based on addition, area/volume confusion, or incorrect multiplication; shuffle deterministically per attempt without changing keys. Fresh retries use distinct bounded integer parameters, integer missing dimensions, nonoverlapping parts and validated keys; reject duplicate question signatures within an attempt. Remediation: knowledge -> unit labels, application -> layer view, problem solving -> inverse multiplication or split view, reflection -> equal-volume comparison. Reassess only failed competencies with fresh items; preserve passed evidence for same lesson version. Optional private spoken reflection not recorded: explain why 2×3×4 and 1×4×6 both hold 24 cubes.

## Anonymous Learning Passport and Museum
Integrate existing passport schema after inspection; do not create a conflicting global store. Lesson record includes lessonId, lessonVersion, competency booleans, bounded attempt counts, assessment form identifier, validated dimensions and computed volume, evidenceType virtual or optional physical self-report. No identity, free text, microphone, camera, trackers or network. Validate imports against schema, allowed keys, ranges and size (max 100 KB for lesson record); reject malformed values, prototype keys and inconsistent computed totals. Export JSON locally, explicit reset clears this lesson after confirmation. Storage unavailable: session memory and export fallback. Certificate Junior Volume Engineer is anonymous and only issued after four competencies pass; dedupe by lesson/version. Exhibit 011 The Architecture of Space: local display of up to three validated equal-volume models and one composite model, with dimensions and cubic units; no public submission.

## Work handoff
After founder design gate, implement site/my-teacher/lessons/MT-5-MATH-001.html using existing shared components and interaction standard. Unit test all 216 prism configurations, all 20 composite settings, shape dedupe, count/geometry correspondence, prediction gating, assessment keys and fresh retries. Test keyboard, touch, screen reader labels, viewport clipping, reduced motion, offline mode, local storage failure, malformed import, export/reset and certificate guard. Record actual test evidence separately; do not claim tests before execution. Preserve versions and obtain founder approval before release. Do not deploy.
## Gemini handoff
Independently verify official Common Core 5.MD.C.3–5 scope, mathematical models, cube rendering, additive volume, both assessment forms, age suitability, accessibility, privacy and image accuracy. Report GREEN/YELLOW/RED with authoritative references, exact corrections and unresolved issues. No publication or deployment.
