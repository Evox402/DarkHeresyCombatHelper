---
name: project-feature-workflow
description: Scope a new feature for an EXISTING, already-scaffolded project into a change file (spec + phased plan) that /implement can pick up. Use when the user wants to add a feature to a project they are already inside — "add a feature", "new feature", "let's build X into this project", "implement X here". NOT for new projects (use project-brainstorm-workflow) and NOT for bug fixes (use project-fix-workflow).
user-invocable: true
argument-hint: [short feature description]
---

# Project Feature Workflow

Takes a feature idea for an existing project and produces one change file:
`meta/changes/<YYYY-MM-DD>-<slug>.md` — a scoped spec plus a phased task checklist.
Then `/implement changes/<YYYY-MM-DD>-<slug>` builds it.

This is `project-brainstorm-workflow` scaled down. The project already has a `SPEC.md` and
`CLAUDE.md` that fix the problem, users, stack, and deployment — so the interview only resolves
the **delta**: what this one feature changes.

## Step 1 — Locate the project

Must run inside a project directory (has both `CLAUDE.md` and `meta/`). If run from the meta
workspace root, list the projects in `meta/projects/index.yaml` and ask which one — or tell the
user to `cd` into it and rerun.

## Step 2 — Read context (archaeologically)

Before asking anything, read:
- `CLAUDE.md` — stack, commands, conventions, key decisions
- `meta/SPEC.md` — current architecture, data models, interfaces (this is current truth)
- `meta/worklog.md` — last entry, for recent state
- The actual code paths the feature will touch — grep and read them; name real files/modules

Anything discoverable by reading is a **fact** — look it up, don't ask.

## Step 3 — Bounded interview

Use `AskUserQuestion`, one thread at a time, digging into vague answers before moving on. Target
**3–8 questions total** — this is a delta on a known system, not a fresh brainstorm. Every question
carries your own recommended answer marked "(Recommended)".

Resolve only:
- **Scope boundary** — what's in this feature, what's explicitly deferred
- **Affected modules** — confirm the files/components you found; surface anything you're unsure about
- **Acceptance criteria** — as `WHEN <condition> THEN <observable result>` lines
- **Non-goals** — and any backward-compat / data-migration risk
- **Open technical choices** the existing SPEC doesn't already answer

Stop once the delta is unambiguous. Summarize the shared understanding in a few sentences and get
explicit confirmation before writing.

## Step 4 — Write the change file

Write `meta/changes/<YYYY-MM-DD>-<slug>.md` (create `meta/changes/` if absent). Slug: lowercase,
hyphens, derived from the feature name. `<YYYY-MM-DD>` is today.

```markdown
---
type: feature
status: planned
created: YYYY-MM-DD
---

# [Feature title]

## Why
[1–3 sentences: the problem or need this feature addresses.]

## Scope
[What changes. The existing modules/files it touches — named.]

## Non-goals
[Explicitly out of scope. Backward-compat / migration notes if relevant.]

## Acceptance criteria
- WHEN [condition] THEN [observable result]
- ...

## Plan
[Same phase/task format as the project's meta/implementation_plan.md. Bias phases toward
VERTICAL SLICES — each phase a thin end-to-end working increment, not a horizontal layer.
Usually 1–3 phases for a feature. Rules: atomic tasks, explicit inter-task dependencies,
Phase 1 has no external dependency, YAGNI.]

### Phase 1: [name of the working increment]
**Verify:** [exact command or check that confirms this phase works end to end]
- [ ] T1.1 [atomic task]
  - Acceptance: WHEN [condition] THEN [result]
  - Dependencies: none
- [ ] T1.2 [atomic task]
  - Dependencies: T1.1
```

## Step 5 — Hand off

Tell the user:
- The file written and its phase count
- Any risk or open question noticed during the interview
- "Run `/implement changes/<YYYY-MM-DD>-<slug>` to build it."

`/implement` handles the rest — including the closing verify beat (build/test/lint, `/code-review`,
visual check for frontend, updating `meta/SPEC.md` if architecture changed, and freezing this file
at `status: done`).
