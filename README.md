# My Teacher

A BillionPrompts.ai K–12 interactive learning platform.

**Learn · Build · Discover · Enjoy · Master**

Development follows a 26-lesson cycle: Kindergarten Mathematics, Kindergarten Science, Grade 1 Mathematics, Grade 1 Science, through Grade 12, then repeat. One lesson at a time, with final owner approval before advancement.

## Current development

- [Curriculum registry](docs/my-teacher/curriculum-registry.json)
- [Interaction standard](docs/my-teacher/interaction-standard.md)
- [Kindergarten Mathematics Lesson 01](site/my-teacher/lessons/MT-K-MATH-001.html) — V0.2.0, prototype, browser testing and approval pending.
- [Shared learning engine](site/my-teacher/shared/learning-engine.js)

Open the lesson HTML in a browser with the relative shared directory intact. No paid API or account is required.

Migrated from `ramandahal/billionprompts`, branch `my-teacher-v1`, retaining the original as backup. This repository is the consolidated My Teacher workspace. No Hostinger deployment without explicit owner approval.

## Consolidated repository layout

The current K–12 curriculum and development records are at the repository root. The earlier PHP/JavaScript learning app is preserved in [legacy/my-teacher](legacy/my-teacher/), with its own README files and relative file structure intact. See [MERGE-NOTES.md](MERGE-NOTES.md) for the source repositories, merge layout, and handling of the README filename overlap.

The legacy application remains a prototype. Review its security and child-safety limitations in its README before any deployment.

### Grade 2 Science pilot

The interactive lesson library includes **The Little Pollinator Engineers** (MT-2-SCI-002). Students model pollen transfer, compare designs, plan a garden patch, and use an offline My Prompt Lab with prepared replies. See the [pedagogy library](docs/my-teacher/pedagogy-library.md) and [AI literacy progression](docs/my-teacher/ai-literacy-progression.md) for reusable lesson design guidance.
