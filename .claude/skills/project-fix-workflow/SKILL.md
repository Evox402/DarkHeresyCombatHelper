---
name: project-fix-workflow
description: Triage and fix a bug in an existing project. Lightweight by default — reproduce, write a failing test, fix, verify — escalating to a scoped change file only when the fix is architectural. Use when the user reports a bug in a project they are inside — "fix bug", "X is broken", "there's a bug in Y", "this is throwing an error". NOT for new features (use project-feature-workflow).
user-invocable: true
argument-hint: [bug description]
---

# Project Fix Workflow

Most bugs are: reproduce it, write a test that captures it, fix it, confirm green. No ceremony.
Only architectural fixes get a change file.

## Step 1 — Locate the project

Must run inside a project directory (has both `CLAUDE.md` and `meta/`). If run from the meta
workspace root, ask which project, or tell the user to `cd` in.

## Step 2 — Reproduce

From `$ARGUMENTS` and the conversation, establish:
- Repro steps
- Expected vs actual behavior

Ask (via `AskUserQuestion`) only what you need to reproduce it — often 1–3 questions, sometimes
none. Read the suspect code paths. Confirm you can reproduce before touching anything.

## Step 3 — Triage

Decide the fix's blast radius:

### Simple / localized fix (the default)
The fix is contained to one module or a few adjacent functions; no interface, data-model, or
cross-module change.

1. Write a test that fails because of the bug (reproduces it at the unit or integration level).
2. Make the fix.
3. Run the test — confirm it passes. Run the lint command from `CLAUDE.md`.
4. Run the broader test suite to check for regressions.
5. Append to `meta/worklog.md`, tagged `[fix]`:
   ```
   ## [YYYY-MM-DD] [fix] — [what was broken]
   **Done:** [root cause + fix + the test added]
   **Next:** [usually "None"]
   **Blockers:** None.
   ```
   No change file. Done.

### Architectural fix (escalate)
The fix touches interfaces, the data model, or multiple modules — or needs its own phased plan.

1. Write `meta/changes/<YYYY-MM-DD>-<slug>.md` (create `meta/changes/` if absent):
   ```markdown
   ---
   type: bug
   status: planned
   created: YYYY-MM-DD
   ---

   # [Bug title]

   ## Why
   [Expected vs actual. Repro steps. Root cause once known.]

   ## Scope
   [Modules/files the fix touches.]

   ## Non-goals
   [Related problems deliberately not addressed here.]

   ## Acceptance criteria
   - WHEN [the repro steps] THEN [correct result]
   - WHEN [regression guard] THEN [still works]

   ## Plan
   ### Phase 1: [name]
   **Verify:** [command]
   - [ ] T1.1 Write a failing regression test that reproduces the bug
     - Dependencies: none
   - [ ] T1.2 [the fix]
     - Dependencies: T1.1
   ```
2. Hand off: "Run `/implement changes/<YYYY-MM-DD>-<slug>`."

## Step 4 — Verify beat

The simple path already verified inline (Step 3). The escalated path is verified by `/implement`'s
closing beat (build/test/lint, `/code-review`, `meta/SPEC.md` update if interfaces changed).
