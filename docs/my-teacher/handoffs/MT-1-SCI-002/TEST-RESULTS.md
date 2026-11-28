# TEST-RESULTS — MT-1-SCI-002

Only checks actually executed in the build environment are recorded below.

## 1. Asset Generation & Integrity Check (Executed via Python `PIL.Image` / `os.path`)
- **Command / Method:** Verified all 11 JPEG images exist in `site/my-teacher/lessons/assets/MT-1-SCI-002/`, open cleanly with Pillow, and have expected `960x720` dimensions and non-zero file sizes.
- **Observed Result:** **PASS**
  - `beam-cardboard.jpg`: 960×720 (48.0 KB)
  - `beam-clear-plastic.jpg`: 960×720 (49.1 KB)
  - `beam-mirror.jpg`: 960×720 (50.8 KB)
  - `beam-wax-paper.jpg`: 960×720 (48.2 KB)
  - `flashlight-mug.jpg`: 960×720 (50.9 KB)
  - `puppet-far.jpg`: 960×720 (47.9 KB)
  - `puppet-middle.jpg`: 960×720 (48.5 KB)
  - `puppet-near.jpg`: 960×720 (48.8 KB)
  - `ruler-vibration-adult.jpg`: 960×720 (45.2 KB)
  - `toy-dark-box.jpg`: 960×720 (39.6 KB)
  - `toy-lit-room.jpg`: 960×720 (65.6 KB)

## 2. Static HTML & Reference Audit (Executed via Python `html.parser` & `re`)
- **Command / Method:** Parsed `site/my-teacher/lessons/MT-1-SCI-002.html` (110,586 bytes) to verify tag IDs, image `src` paths, `alt` attributes, and external URL references.
- **Observed Result:** **PASS**
  - Total `<button>` elements: `69`
  - Duplicate element `id` attributes: `0` (`[]`)
  - Total static `<img>` tags: `18` — all `18` resolve to existing files in `assets/MT-1-SCI-002/` and all `18` include explicit `alt` attributes.
  - Dynamic JS image references (`assets/MT-1-SCI-002/*.jpg`): `10` unique paths — all `10` resolve to existing local files.
  - External HTTP/HTTPS URLs in HTML attributes: `0` (`[]`).
  - Network API calls (`fetch`, `XMLHttpRequest`) in inline JavaScript: `0` (only string literal `'http://'` in XML SVG namespace `xmlns="http://www.w3.org/2000/svg"`).

## 3. Checks Not Run in This Environment
- **JavaScript Engine / Headless Browser Execution:** `node`, `chromium`, and `playwright` are not installed in this Python execution container. Live DOM interaction, pointer drag-and-drop, Web Speech API narration, print layout rendering, and screen-reader announcements have **not** been executed in a live browser and must be verified during human/reviewer QA.
