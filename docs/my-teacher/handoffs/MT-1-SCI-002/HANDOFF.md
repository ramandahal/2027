# HANDOFF — MT-1-SCI-002: The Little Light and Sound Laboratory

## 1. Lesson Metadata & Status
- **Lesson Number:** 030
- **Lesson ID:** `MT-1-SCI-002`
- **Cycle:** 002
- **Grade / Age Band:** Grade 1 Science (Ages 6–7)
- **Title:** The Little Light and Sound Laboratory
- **Draft Version:** `0.1.0`
- **Philosophy:** Learn · Build · Discover · Enjoy · Master
- **Planned Repository Path:** `site/my-teacher/lessons/MT-1-SCI-002.html`
- **Local Asset Folder:** `site/my-teacher/lessons/assets/MT-1-SCI-002/`
- **Current Status:** **Implementation for review; NOT founder-approved, tested with Grade 1 learners, or published.**

## 2. How to Open & Run Offline
1. Unzip `MT-1-SCI-002-Gemini-Handoff.zip` to any local folder.
2. Open `site/my-teacher/lessons/MT-1-SCI-002.html` directly in any modern desktop, tablet, mobile, or TV browser (`file://` protocol or any static local HTTP server).
3. No internet connection, external fonts, CDN scripts, or build step is required.
4. To print the student observation sheet and teacher key, navigate to **7. Print Sheet** in the lesson stepper and press **Print Sheet** (or `Ctrl+P` / `Cmd+P`).

## 3. What Is Implemented
- **7-Stage Pedagogical & Japanese Lesson Structure (~24 min + ~8 min mastery):**
  1. **Learn (~4 min):** Teacher script, lit-room vs. dark viewing-box photographic comparison, and 4-material beam comparison (clear plastic, wax paper, cardboard, mirror). Carefully avoids stating that reflected light always travels straight back toward its source.
  2. **Hatsumon (~3 min):** Driving question (*“How can we make a shadow puppet show and a gentle sound without speaking?”*) with mandatory picture prediction before revealing the model outcome.
  3. **Build Lab (~7 min):** Interactive SVG light and sound bench with 4 modes:
     - *Viewing Box:* Lamp ON/OFF, non-luminous toy vs. self-lit mini-lamp under an idealized no-stray-light assumption.
     - *Light Beam:* Lamp ON/OFF with none, clear plastic, wax paper, cardboard, or mirror.
     - *Shadow Size:* Point-source geometric model with lamp at `x = 0`, fixed screen at `x = 60` model units, puppet height `4` model units, and positions `x = 15` (`16` units), `x = 30` (`8` units), and `x = 45` (`5.33` units), explicitly labeled as model units with a note that real lamps have width and produce softer edges.
     - *Gentle Vibration:* Resting vs. gently plucked secured ruler/wide band.
     - Includes tap, keyboard (`ArrowLeft`/`ArrowRight`), and pointer drag-and-drop controls, prediction-before-test prompts, bounded trial history (`max = 12`), Undo, Reset, and Replay.
  4. **Discover (~5 min):** Adult-supervised safety protocol, tabletop flashlight and shoebox observation guides (including stray-light limitation logging), and an interactive **Bansho** comparison board labeling digital simulation, adult demonstration, and child physical observation evidence separately.
  5. **Enjoy (~5 min):** **Monozukuri** & **Kaizen** paper shadow puppet construction and distance refinement, plus latex-allergy-safe ruler/silicone-band vibration activity with a silent visual alternative.
  6. **Master & Gallery (~8 min):** Two independent assessment forms (Form A and Form B) with shuffled 3-option picture choices (correct, plausible misconception, unrelated), tracking 4 separate competencies (`knowledge`, `application`, `problemSolving`, `reflection`), anonymous local certificate download (`Little Light and Sound Scientist`), local-only museum exhibit (`The Gallery of Light and Sound`), and schema-validated anonymous JSON Learning Passport export/import.
  7. **Print Sheet:** 4-row picture-circle student observation sheet with evidence-source checkboxes and a teacher/family key that accepts accurate real-world observations alongside ideal model outcomes.
- **Accessibility & Privacy:**
  - Zero PII, no name/age/location fields, no microphone/camera usage, no network requests, and safe `try/catch` handling when `localStorage` is blocked.
  - Controls sized to `>= 48px` minimum touch targets, visible `:focus-visible` outlines, High Contrast toggle, Reduced Motion toggle (plus `prefers-reduced-motion` support), optional local Web Speech API read-aloud, and a Take a Break overlay.

## 4. Known Limitations & Uncertainties Flagged for Review
- **NGSS Standards Text Verification (Offline Sandbox Constraint):** Web search was disabled by system rules during this build, so exact verbatim NGSS Performance Expectation text at `nextgenscience.org` (`1-PS4-1`, `1-PS4-2`, `1-PS4-3`) could not be fetched live. The lesson aligns to the standard concepts specified in the prompt and explicitly notes that `1-PS4-1` is partially covered (vibrating materials make sound; does not assess sound causing materials to vibrate). Reviewer should verify exact PE wording if quoting NGSS verbatim in repository metadata.
- **Visual Assets:** Because the image generation tool outputs were not mounted into the Python sandbox filesystem, all 11 local `.jpg` assets in `site/my-teacher/lessons/assets/MT-1-SCI-002/` were procedurally rendered using NumPy/Pillow 3D shading and optical light-cone modeling (`960x720`). They are clean, high-contrast, offline-ready, and properly licensed (original project generation), though the founder may optionally swap in real studio photographs later using the exact same filenames.
- **Browser Runtime Execution:** Automated validation verified HTML structure, attribute integrity, local asset paths, zero external URLs, and JSON/SVG export logic via Python scripts; however, no headless browser (`Playwright`/`Puppeteer`) or `node` binary was installed in the container, so interactive visual/screen-reader testing in Chrome/Safari/Firefox remains to be completed by the human reviewer.
- **SVG Download Format:** The downloadable certificate and museum exhibit card export as standalone vector `.svg` files (offline-capable without external canvas/PDF libraries).
