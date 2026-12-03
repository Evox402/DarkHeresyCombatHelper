---
description: Execute an implementation plan step by step
argument-hint: [phase/task-id, or changes/<file> for a feature/bug]
---

## Instructions

Read before doing anything:
1. `meta/worklog.md` — last entry only, to understand prior state
2. `CLAUDE.md` — conventions, commands, key decisions, communication style

Then pick the active plan:
- **`$ARGUMENTS` looks like `changes/<name>`, `<date>-<slug>`, or `<slug>`** → the active plan is
  `meta/changes/<file>.md`. Read its frontmatter + `## Why` / `## Acceptance criteria` / `## Plan`
  sections. Work the tasks in its `## Plan`.
- **Otherwise** → the active plan is `meta/implementation_plan.md`. If `$ARGUMENTS` is a phase number
  or task ID, jump there; else resume from the first unchecked task.

Read `meta/SPEC.md` for technical context on the task being implemented.

Follow the communication style defined in `CLAUDE.md`.

## Execution

For each task in the active plan:
1. **Read** the task requirements and relevant spec sections
2. **Implement** — spawn parallel subagents for tasks with no mutual dependencies
3. **Verify** — run the phase's Verify command from the active plan
4. **Checkpoint** — check off the task in the active plan file (the change file, or `implementation_plan.md`)
5. **Report** — one-line summary

For a change file: set `status: in-progress` in its frontmatter when you start the first task.

After completing a phase or stopping mid-session, append to `meta/worklog.md`:

```
## [YYYY-MM-DD] [<change-slug if working a change file>] — [brief session title]
**Done:** [what was implemented]
**Next:** [next task ID and name]
**Blockers:** [any issues, or "None"]
```

## Subagent usage

- Each subagent gets: spec context, its specific task, project conventions from `CLAUDE.md`
- Subagents must not write `meta/worklog.md` or any plan file — only the orchestrator does
- Merge results, resolve conflicts, then verify

## Updating the plan

When reality diverges from the plan: update the active plan file to match, note it in
`meta/worklog.md`. Don't silently diverge. Check off tasks only — don't restructure a plan mid-run.

## Error handling

- Build/test failure: fix immediately before continuing
- Missing dependency from an earlier phase: stop and report, don't skip ahead
- Ambiguous requirement: check `meta/SPEC.md`; if still unclear, ask the user

## Completion (verify beat — always run this)

When the active plan has no unchecked tasks left:
1. Run full build + test + lint (commands from `CLAUDE.md`)
2. Run `/code-review` on the diff
3. **Frontend projects:** run the `playwright-utility` skill against the dev server — screenshot the
   changed screens, smoke-test any flow the change defines; note screenshot paths in the worklog
4. If the work changed architecture, data models, or interfaces → update `meta/SPEC.md` to match
5. If a change file was the active plan → set its frontmatter `status: done` (the file is now frozen history)
6. Append the final `meta/worklog.md` entry; summarize what was built and any remaining TODOs

## No work left?

If the active plan is `meta/implementation_plan.md` and every task is already checked: don't stop
silently. Run `ls meta/changes/`, list any files with `status: planned` or `status: in-progress`, and
ask the user which to pick up — or suggest `/feature` / `/fix` to scope new work.
