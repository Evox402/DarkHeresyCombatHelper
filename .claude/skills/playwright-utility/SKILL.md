---
name: playwright-utility
description: Visually verify a running frontend during development — screenshot pages and elements, capture console errors, and smoke-test user flows with a headless browser. Use when the user wants to "screenshot the app", "see the UI", "visually check" a change, "browser test" a flow, or verify a frontend renders correctly. Wraps the Playwright library via small Node scripts (no MCP server).
allowed-tools: Bash, Read, Write, Edit
---

# Playwright Utility

CLI-style visual verification for frontend work. Two scripts, run with `node`. Prefer this over a
Playwright MCP server: ~4× fewer tokens per session and nothing to connect.

## Prerequisites (once per project)

```bash
npm i -D playwright && npx playwright install --with-deps chromium
```

`--with-deps` pulls the system libraries Chromium needs (`libnss3`, `libnspr4`, `libxdamage1`, …).
Plain `npx playwright install chromium` is **not enough** on a stock WSL2 / minimal Debian-Ubuntu
box — the browser will fail to launch with `error while loading shared libraries: libnspr4.so`.

`--with-deps` needs `sudo` (it runs `apt`). If there is no passwordless sudo, side-load the missing
libs without root, then point the loader at them **in the same shell** that runs the scripts:

```bash
mkdir pwdeps && cd pwdeps
apt-get download libnss3 libnspr4 libxdamage1        # no root needed
for d in *.deb; do dpkg -x "$d" root; done
mkdir lib && find root -name '*.so*' -exec cp -P {} lib/ \;
export LD_LIBRARY_PATH="$PWD/lib:$LD_LIBRARY_PATH"   # keep for every shot.mjs / flow.mjs call
```

Run `node -e "require('playwright').chromium.launch().then(b=>b.close())"` — a clean exit means the
browser is good to go. The side-loaded dir is often session-temp, so the durable fix is still a
`--with-deps` install once root is available.

The project's dev server must be running — use the Dev command from the project's `CLAUDE.md`.
Screenshots go to `meta/screens/` by default (gitignore it if noisy).

## shot.mjs — screenshot a page / element, report console errors

```bash
node .claude/skills/playwright-utility/scripts/shot.mjs \
  --url http://localhost:5173/dashboard \
  --name dashboard \
  [--selector "[data-testid=chart]"] \
  [--wait "text=Loaded"] \
  [--viewport 1280x800] \
  [--out meta/screens]
```

Writes `<out>/<name>.png` (full page) and, if `--selector` given, `<out>/<name>-el.png`.
Prints any `console.error` / page errors / failed requests. Exit code 1 if any error was seen.

## flow.mjs — smoke-test a user flow

```bash
node .claude/skills/playwright-utility/scripts/flow.mjs --spec meta/screens/flows/login.json [--out meta/screens]
```

Flow spec (JSON):

```json
{
  "name": "login",
  "baseURL": "http://localhost:5173",
  "viewport": "1280x800",
  "steps": [
    { "goto": "/login" },
    { "fill": "#email", "value": "a@b.com" },
    { "fill": "#password", "value": "secret" },
    { "click": "button[type=submit]" },
    { "waitFor": "text=Welcome" },
    { "shot": "after-login" },
    { "expect": "text=Welcome", "toBe": "visible" }
  ]
}
```

Runs the steps in order, screenshots each `shot` step, prints `PASS`/`FAIL` per `expect` and an
overall result. Exit code 1 on any failure or console error.

## When the verify beat calls this

`/implement`, `/feature`, and `/fix` invoke this on frontend projects after the code is done:
`shot.mjs` for each screen the change touched, `flow.mjs` if the change file defines a flow. Attach
the screenshot paths to the worklog entry so the next session can see what shipped.
