# Hostinger handoff — My Teacher preview

## Release contents

The static site lives under `site/my-teacher/`. After this change is approved and merged to `main`, the preview includes:

- `index.html` — lesson directory
- `lessons/MT-K-MATH-001.html` — Kindergarten counting lesson
- `lessons/MT-3-MATH-001.html` — Grade 3 multiplication lesson
- `shared/learning-engine.js` — anonymous local Learning Passport and certificates

This folder is the web root payload. Keep the `lessons/` and `shared/` paths beside `index.html`; the pages use relative links. Do not upload the repository's `docs/` or development files into the public web root.

## Hostinger steps

1. Review and merge the lesson pull request first so the Hostinger source matches the reviewed repository state.
2. In Hostinger, select the document root assigned to `myteacher.billionprompts.ai`.
3. Upload the contents of `site/my-teacher/` into that document root, preserving its folder structure. If Hostinger is connected to GitHub, configure its deployment source to the approved `main` branch and this folder as the published directory.
4. Visit the subdomain over HTTPS and confirm the home page, both lesson links, shared script, certificate download, and mobile layout.

## Release state

This is an unpublished preview package. The Grade 3 lesson and complete Hostinger deployment have not been browser-tested. The registry correctly records the lesson as coded, approval pending, and not tested. Do not describe it as production-ready until those checks are completed and the founder approves release.
