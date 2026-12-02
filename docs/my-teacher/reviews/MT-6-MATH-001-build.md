# Grade 6 Mathematics — The Hidden Power of Ratios

## Handoff and claim
- Task: MT-6-MATH-001; contributor: Codex; date: 2026-12-01 America/New_York (2026-12-02 UTC).
- Founder instruction: “work for grade 6 maths.” This authorizes the Grade 6 assignment despite the stale kindergarten pointer in the root status files.
- Branch: `ai/codex/MT-6-MATH-001`.
- Base commit: `2436322b7cea789b26e0edf3ca95873c8f701bc6`.
- Status: implemented, reviewable; automated checks and scoped desktop browser checks passed. Independent review and founder approval pending. Unpublished.
- Scope: first Grade 6 ratios lesson only. The existing 0.1.0 draft remains unchanged. This is not the whole Grade 6 curriculum.
- Owned additions: `site/my-teacher/lessons/MT-6-MATH-001.html`, `site/my-teacher/lessons/grade6-ratios/{model.js,app.js,style.css}`, `tests/grade6-ratios.test.cjs`, this handoff.
- Shared edits: one interactive catalog entry in `site/my-teacher/index.html`; Grade 6 ID, certificate title and strict import validation in `site/my-teacher/shared/learning-engine.js`.
- Open PRs and branches inspected before implementation: no Grade 6 overlap. Several other lesson PRs edit the catalog/passport. Integrator must union catalog entries and allowed lesson IDs, and preserve all certificate variants. No merge or deployment performed.

## What learners can do
1. **Learn:** distinguish ordered part-to-part and part-to-whole ratios; predict the matching recipe.
2. **Observe:** change 1–8 identical batches and see tiles, table and coordinates update together. The graph explicitly labels its axes and mathematical origin.
3. **Explore:** build quantities from 1–24 with buttons or numeric inputs; predict equivalence; get exact feedback; undo/reset; collect three unique equivalent recipes. Compare editable fictional prices using exact cross products, including ties and rounded displayed rates. Predict and test distance at a constant 30 m/min, including zero time.
4. **Practice:** eight coached items covering interpretation, equivalent ratios, unit rates and reasoning, with hints and explanations.
5. **Demonstrate:** select a scaling claim and numerical evidence for the collected recipes; download an anonymous recipe card. Optional teacher-led AI tutoring prompt is text only; no AI service is integrated.
6. **Master:** eight generated questions, two each for Understand, Apply, Solve and Reason. All four competencies must pass on one form. No hints or item feedback within the form before submission. Responses lock after submission; retests use new parameters during the session. A missed item blocks a new award. Selecting a constructed quantity renders nut tokens.
7. **Passport:** existing schema version 1 (`schemaVersion`, `mastered`) is retained. Anonymous local awards, backup export/import/reset, appropriate Grade 6 certificate and museum exhibit. Kindergarten certificate remains intact. Unknown fields/IDs, malformed and oversized imports are rejected. Storage failure retains session progress and offers export.
8. **Access:** keyboard/tap controls, visible focus, non-color labels, text alternatives, large display mode, printable practice/answers, optional browser speech with the same full text displayed. No names, free-text records, accounts, trackers, microphone or paid runtime API.

## Curriculum evidence and teaching notes
Authoritative source checked 2026-12-01: https://www.thecorestandards.org/Math/Content/6/RP/

| Standard | Implemented evidence | Coverage limit |
| --- | --- | --- |
| 6.RP.A.1 | Ordered recipe labels, part-to-whole introduction, two interpretation items | Lesson context examples; independent review pending |
| 6.RP.A.2 | Cents per item and metres per minute, exact fraction/decimal representation | Positive whole-number quantities, no complex fractions |
| 6.RP.A.3a | Equivalent table, missing-value question, linked plotted pairs | Partial: coordinates are plotted by the app; student-produced plotting is on the printable extension, not digitally assessed |
| 6.RP.A.3b | Unit-price comparison and constant-speed prediction/problem | Covered task types; not a claim of the entire domain |
| 6.RP.A.3c–d | Not taught | Percent and unit-conversion lessons remain future work |

Suggested prerequisites: multiplication, division, fractions, table reading. Allow breaks and use the stages across more than one sitting if needed.

Begin with the 4:6 versus 4:5 prediction. Ask “What must stay the same when the recipe gets larger?” Let learners try their own quantities before offering a hint. Compare grouping, scaling and unit-rate methods. During reflection, ask for a counterexample to “adding 1 always works,” and have learners explain why equal totals are insufficient. Use the provided worksheet for independent drawing/plotting and a small-group discussion. No mandatory timer or speed score.

### Revision from the longer draft
This implementation uses tap/keyboard controls instead of optional drag; one shared recipe undo history; separate resets for shops and robot; on-screen narration transcript rather than word-synchronized highlighting. Practice and recipe collections are session-only. The shared passport stores lesson completion IDs, not full assessment evidence. Imports therefore cannot authenticate the underlying work and are explicitly self-reported. Mastery resets all four competencies on each fresh form rather than carrying earlier partial passes forward. New forms are generated per session; reloading restarts the sequence. These limits are disclosed for review, not silently treated as completed draft requirements.

## Verification evidence
Environment: Node.js in managed Linux; live Chromium cloud browser using the managed preview service. Tests used the actual lesson and shared engine; no external browser automation package. Source checks and tests can be repeated with:

```sh
node --check site/my-teacher/lessons/grade6-ratios/model.js
node --check site/my-teacher/lessons/grade6-ratios/app.js
node --check site/my-teacher/shared/learning-engine.js
node tests/grade6-ratios.test.cjs
git diff --check
```

| Check | Expected / actual | Status |
| --- | --- | --- |
| 576 recipe pairs (1–24 by 1–24) | Exact equivalence agrees with integer arithmetic for every pair | Pass |
| 2,304 rate comparisons plus tie/close-price cases | Correct ordering with exact products, including $10/7 vs $13/9 | Pass |
| Boundary validation | Reject zero/negative/out-of-range/fractional/NaN quantities; allow robot time 0 | Pass |
| Rounded decimals | 1/8 cent displays approximately 0.13, 1/4 equals 0.25; recurring decimals labeled approximate | Pass |
| 100 generated mastery forms | Unique immediate retest, valid construction range, unique choices, answer present, independent construction/speed arithmetic | Pass |
| 800 individual missed-item cases | Any one missed answer prevents mastery, and the appropriate competency fails | Pass |
| Engine import/export/reset | Malformed JSON, unknown keys/IDs, wrong schema, oversized file rejected; round trip retains known awards, reset clears | Pass (Node VM) |
| Existing Kindergarten achievement | Preserved alongside Grade 6; duplicate awards prevented; both certificate texts correct | Pass (Node VM) |
| Blocked storage | Session award retained; persistence reports false; reset works in memory | Pass (Node VM) |
| Browser Observe | Keyboard End on batch slider produces 16:24 and eight table rows | Pass |
| Browser Explore | 4:6, 6:9, 8:12 save once each; zero input blocks check; reset and undo; default and tied prices; 120 m and 0 m predictions | Pass |
| Browser Demonstrate | Three recipes plus matching claim/evidence enable download control | Pass |
| Browser Practice | Empty answer requests a choice; hint, next-question and navigation controls respond | Pass |
| Browser Master | Seven correct items block certificate; fresh form changes values; all eight correct enable award, certificate and museum; reload preserves award; confirmed reset removes award | Pass |
| Responsive layouts | All six stages in 320, 390, 820, 1280 px iframe widths; content widths 305, 375, 805, 1265 after scrollbar; no horizontal overflow | Pass (responsive layout, not touch-device emulation) |
| Large display | Explore at 390 px frame / 375 px content remained within viewport | Pass |
| JavaScript syntax and whitespace | No syntax or whitespace errors | Pass |
| Privacy/source dependencies | Local scripts/styles only; no fetch, analytics or third-party font required in lesson; source review | Pass (source inspection) |
| Console | Observed errors originate in Chrome extension metadata handling, not lesson URLs | Informational; full clean-console audit pending |
| Print dialog, actual download/import file picker | Output generation tested in VM; native dialog and file-picker round trip not run | Not tested |
| Audio playback quality | Browser-dependent speech fallback implemented; audible output not assessed | Not tested |
| Screen reader, contrast audit, physical phone/touch, TV | Semantic controls inspected, some keyboard actions exercised; full assistive/device audit not run | Not tested |
| Independent curriculum review / founder approval | Required before release | Pending |

Overall QA: **YELLOW — reviewable implementation, not approved for release.** Responsive geometry testing is not a WCAG conformance claim.

## Integration handoff
Keep the original draft and its download entry. Merge the new interactive entry alongside it. Reconcile the two shared files with other lesson branches before merging. After review, the integrator should update only the MT-6-MATH-001 registry entry to the confirmed implementation/test status and link this report; do not label the whole Grade 6 course complete. Root registry, status, queue and changelog remain untouched here, following AGENTS.md's integrator-on-merge rule.

Review the remaining quality gates, obtain founder approval, and only then consider the next lesson. No hosting deployment is included.
