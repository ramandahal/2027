# Task queue
The [Master Skill production phases](MASTER-SKILL.md#production-phases) set the scope. Phase 1 covers Kindergarten through Grade 8 Mathematics and Science. Use the [curriculum registry](docs/my-teacher/curriculum-registry.json) and open pull requests to identify existing material and remaining work. The [five-lesson batch](docs/my-teacher/accelerated-production-batch-01.md) is a subset of Phase 1. The founder authorizes assignments, and the integrator coordinates branch ownership.

## Kindergarten pilot tasks

These are proposed assignments for the counting pilot and early Kindergarten work.
| ID | Task | Suggested owner | Status | Dependency |
|---|---|---|---|---|
| T01 | Establish nine shared intelligence documents | ChatGPT | Complete when committed | None |
| T02 | Verify standards, pedagogy and visual specifications | Gemini | Ready, unassigned | T01 |
| T03 | Audit and improve counting interactions, mastery and passport | Claude | Planned, unassigned | T02 |
| T04 | Build homepage/classroom navigation, integrate lesson | ChatGPT | Planned, unassigned | T01; coordinate shared paths |
| T05 | Independent educational and browser QA | Separate reviewer | Planned | T03, T04 |
| T06 | Present lesson and evidence for founder approval | ChatGPT | Blocked | T05 |
| T07 | Kindergarten Science 01 | Unassigned | In Phase 1 batch scope | Founder assignment |
Claim record: task ID, model, branch, base SHA, owned paths, status. Status values: ready, claimed, in-progress, review, blocked, complete. A model must not self-approve a lesson. Deployment requires separate founder authorization.
