# My Teacher repository consolidation

**Target:** `ramandahal/2027`  
**Sources:** `ramandahal/myteacher` (main) and `ramandahal/my-teacher` (master)  
**Date:** 2026-11-28

## Layout

- The `myteacher` project remains at the repository root, preserving its paths for curriculum records, lesson drafts, and the interactive lesson.
- The complete `my-teacher` PHP/JavaScript application is copied under `legacy/my-teacher/`. Its internal paths and README files are preserved, so relative application paths stay together.
- The only source filename collision was `README.md`. The root README retains the primary project's existing content and adds this consolidated layout. The older app's README is preserved at `legacy/my-teacher/README.md`.

No source files were intentionally dropped or overwritten. The merge changes file location for the older app by adding the `legacy/my-teacher/` prefix.

## Validation status

The source trees were inventoried before copying. No application code was intentionally rewritten. No functional or browser tests were run as part of this repository merge. The legacy README documents security, privacy, and child-safety limitations that require review before any public deployment.
