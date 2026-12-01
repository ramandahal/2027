# Grade 2 Science pilot report

December 1, 2026 · Codex · MT-2-SCI-002 v0.2.0
Branch `ai/codex/MT-2-SCI-002` · main base `2436322` · continued from `5b5e00f` · [PR #11](https://github.com/ramandahal/2027/pull/11)

## Completed

- All nine lesson sections are available from the lesson navigation. Learners study a realistic bee illustration and labeled flower cross-section, predict where pollen travels, use the mind map and exploded assembly diagram, and compare trials in a notebook.
- The model supports mouse drag and equivalent touch and keyboard buttons. Students select pad texture and pickup touches, predict delivery, and compare results. The garden mission includes a bloom-time choice, a paper carrier project, and a local native-flower planning activity.
- My Prompt Lab includes three prepared requests and explanations, a visible prompt transfer and processing status, reduced-motion support, and a reply-matching check with feedback. It uses bundled content and collects no student information.
- Practice provides immediate corrective feedback. Mastery requires both one-touch model trials and four independently answered questions. Missed answers lead to review, an additional practice question, and an alternate quiz. The two quiz forms cycle on further attempts.
- Reflect shows progress during the current session. The anonymous Little Pollinator Engineer achievement persists in the shared Passport and can be exported, imported, cleared, and downloaded as an unnamed certificate. Replaying clears the current session activity state.
- The pedagogical reference contains 17 techniques and guidance for choosing them. The AI literacy progression covers Grades 2–12, with the Grade 2 experience implemented.
- The standard is NGSS 2-LS2-2. The activity uses its animal pollination model option. Students develop and compare a simple model that mimics an animal moving pollen. Model token counts are illustrative. [NGSS 2-LS2-2](https://www.nextgenscience.org/pe/2-ls2-2-ecosystems-interactions-energy-and-dynamics)

## Changed files

| Location | Change |
|---|---|
| `site/my-teacher/index.html` | Catalog entry inherited from the opening PR commit. |
| `site/my-teacher/lessons/MT-2-SCI-002.html` | Lesson content, sections, diagrams, lab, quiz and Passport controls. |
| `site/my-teacher/lessons/pollinators/lesson.js` and `lesson.css` | Model interactions, practice, mastery, progress and responsive presentation. |
| `site/my-teacher/lessons/pollinators/prompt-lab.js` | Prepared requests and replies, submission and matching logic. |
| `site/my-teacher/lessons/pollinators/bee-and-flowers.webp` | Locally bundled AI-generated illustration inherited from the opening PR commit. |
| `site/my-teacher/shared/learning-engine.js` | Adds the pilot achievement and certificate to the existing Passport. |
| `docs/my-teacher/curriculum-registry.json` | Pilot path, standard, version and test status. |
| `docs/my-teacher/pedagogy-library.md`, `ai-literacy-progression.md`, `pollinator-pilot-report.md`, and `README.md` | Reusable guidance, progression, test report and entry point. |
| `tests/pollinators.cjs` | Repeatable browser exercise and regression checks. |

## Verification

December 1, 2026. Cloud Linux with Chromium 156.0.8078.79 and Playwright. Tested application revision `91c2c03`. Serve `site/` on port 3000 and run `node tests/pollinators.cjs` with Playwright available. The script accepts `CHROMIUM_PATH` and `MY_TEACHER_TEST_URL`.

| Gate | Result and evidence |
|---|---|
| Curriculum | Pass for standards scope check. Verified the pollination-model option against the official performance expectation. Independent instructional review pending. |
| Activities and mastery | Pass in desktop Chromium at 1440 × 900 and Pixel 7 emulation. Checked library navigation, visualization controls, both garden choices, four trial settings and token totals, drag/drop and touch buttons, undo/reset, notebook comparison, practice feedback, mastery gating, remediation, alternate quiz, and award. |
| Prompt Lab and privacy | Pass. Checked all three replies with the browser context offline, keyboard and touch submission, correct and incorrect matches, lack of editable controls, and absence of external requests in the tested flows. |
| Passport | Pass. Verified certificate and export downloads, reload persistence, canceled and confirmed reset, valid import, invalid-file feedback, and preservation of a previously earned Kindergarten Math achievement. |
| Accessibility and devices | Pass for scripted keyboard Prompt Lab, desktop mouse, mobile touch emulation, reduced-motion path and horizontal overflow check. Screen-reader, physical-phone, TV, and full WCAG checks are untested. |
| Visual and audio | Image load and interactive diagram checks passed. Audio is not applicable because the pilot uses text and diagrams. Independent visual-content review pending. |
| Engineering and release | HTML assets loaded and JavaScript, JSON, and diff checks passed. The browser test excludes the catalog’s existing incidental browser favicon request. Deploy and merge were not performed. |

## Remaining

Independent science and accessibility review, physical-device and TV checks, and founder approval. Grades 3–12 AI literacy activities are specified for future lessons.

## Science and Grade 2 reading review · v0.2.1

| Reviewed | Finding and revision |
|---|---|
| Flower anatomy, pollen and seeds | Anthers make pollen. A stigma can receive it. The lesson uses flowering plants and distinguishes pollen transfer from the later steps needed to form seeds. Simplified the core explanation and labeled the diagram as a simple side view. |
| Three prepared replies | Checked the bee, butterfly, and bloom-time explanations. Bees can pick up pollen on their body hairs. Butterflies can accidentally move pollen while visiting flowers. Regional native flowers with varied bloom times provide more opportunities for pollinators to find food. Clarified how moving pollen can help a flower and described the seasons as examples. |
| Image and model evidence | The bee image is a labeled AI-generated illustration suitable for discussing a flower visit. Use the diagram to teach anatomy. The numerical model rules are authored examples. The revised note tells students those numbers were made up for the model. The paper activity asks students to count their own results. |
| Grade 2 and challenge | Shortened explanations and defined terms in context. The higher challenge uses two trial counts to support a choice and asks why the number of touches stays the same. |
| Standards | NGSS 2-LS2-2 remains the science performance expectation. The guided explanation of connected scientific steps practices CCSS.ELA-LITERACY.RI.2.3. Asking a question, taking turns, and building on a partner’s explanation practices parts of SL.2.1. The partner activity gives practice in these skills. Classroom observation would be needed to assess them. |

Science sources: [National Park Service pollinator overview](https://www.nps.gov/subjects/pollinators/what-is-a-pollinator.htm), [Britannica pollination and flower anatomy](https://www.britannica.com/science/pollination), and [Xerces regional plant lists](https://xerces.org/pollinator-conservation/pollinator-friendly-plant-lists).

Standards sources: [NGSS 2-LS2-2](https://www.nextgenscience.org/pe/2-ls2-2-ecosystems-interactions-energy-and-dynamics) and [Common Core ELA standards, printed pages 13 and 23](https://corestandards.org/wp-content/uploads/2023/09/ELA_Standards1.pdf).

Content and reading demand were reviewed against the cited sources and standards. Actual Grade 2 classroom comprehension and independent review are still pending.

The v0.2.1 revision passed the same desktop and emulated mobile Chromium activity suite. JavaScript syntax, registry JSON and diff checks passed.
