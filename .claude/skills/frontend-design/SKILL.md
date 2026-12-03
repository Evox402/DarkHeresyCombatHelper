---
name: frontend-design
description: Create distinctive, production-grade frontend interfaces with high design quality. Use this skill when the user asks to build web components, pages, artifacts, posters, or applications (examples include websites, landing pages, dashboards, React components, HTML/CSS layouts, or when styling/beautifying any web UI). Also used by project-scaffolding to generate meta/design_guideline.md for frontend projects.
---

# Frontend Design

Two modes depending on context:

- **Mode A — Generate `meta/design_guideline.md`**: called by `project-scaffolding` for frontend projects. Produces a token-explicit design constraints document the project will use throughout implementation.
- **Mode B — Implement UI**: called ad-hoc to build a component, page, or application. If `meta/design_guideline.md` exists, read and follow it. If not, establish a design system first, then implement.

Mode A's output has to survive *without* the interview that produced it — a later implementing agent reads only the guideline. So the design decisions must be good on the first pass; the qualitative guidance below matters as much as the mechanical token system.

---

## Approach (both modes)

Approach this as the design lead at a studio known for giving every client a distinct visual identity, not a templated default. Make deliberate, opinionated choices specific to this brief. If the brief doesn't identify the actual subject matter, infer one concrete subject, audience, and primary job as a proposal — the subject's industry and vernacular are where distinctive choices come from; a toy for 8-year-olds and a dashboard for financial analysts should look nothing alike.

## Calibration — the current AI-generated-design tells to avoid

These cluster and repeat regardless of subject, which is exactly what makes them read as generated rather than designed:

1. A warm cream background (~#F4F1EA) with a high-contrast serif and a terracotta/warm-clay accent (~#D97757) — this specific pairing reads as an AI-tool tell on a user-facing brief.
2. Near-black background with a single bright acid-green or vermilion accent.
3. Broadsheet layout: hairline rules, zero border-radius, dense newspaper columns.
4. The SaaS-card kit: identical rounded cards, one border-radius applied everywhere regardless of hierarchy, the same soft grey shadow under each, gradient washes as decoration.
5. Template chrome: tracked-out ALL-CAPS eyebrow labels above every heading; meta strings joined with middle dots; a monospace face for small data labels; a "→" appended to every link/button.
6. Purple-to-blue or purple-to-pink gradient hero backgrounds; gradient text on KPI numbers.
7. Glassmorphism cards (`backdrop-filter: blur`) as a default, not a deliberate choice.
8. Three identical feature cards in a symmetric row; symmetrical layouts for every section.
9. Bounce/elastic entrance easing; scattered fade-and-slide-up on every section.
10. Cards nested inside cards; confetti/particle/floating-blob backgrounds as default atmosphere.
11. Inter, Roboto, Arial, or system-ui as the unexamined default font.
12. A single generic blue accent with no semantic variation; dramatic `box-shadow` on every interactive element.
13. Flat typographic hierarchy (everything the same weight and size); arbitrary spacing values off the grid.

All of these are legitimate for some specific brief — the rule is they must be a choice made for this brief, not the default you'd produce for any similar page. Where the brief pins down a direction, follow it exactly, including if it explicitly asks for one of these looks. Where it leaves an axis free, spend that freedom elsewhere.

---

## Mode A — Generate Design Guideline

### Step 1 — Interview

Use `AskUserQuestion` to establish design direction. Two rounds.

**Round 1** (3 questions):
- What is this product and who uses it? (Consumer app, internal tool, marketing site, dashboard, etc.)
- What emotional register should the UI convey? (Trust/serious, playful/energetic, premium/refined, technical/dense, minimal/calm, bold/expressive)
- Are there reference products, sites, or apps whose aesthetic feels right? (Even partial or "I like X but not Y" answers are useful)

**Round 2** (2 questions):
- Any hard constraints? (Framework, existing brand colors, accessibility requirements, dark/light preference)
- What's the primary interaction pattern? (Read-heavy content, data-dense dashboard, form-driven flows, showcase/marketing, creative/portfolio)

### Step 2 — Define the Design System

From the interview answers, define all tokens explicitly. No vague descriptions — every value must be a concrete number, name, or hex code.

#### Color Tokens

Two tiers:

```
Primitive (raw values):
  [name]-[shade]: [hex]   — e.g. slate-900: #0f172a

Semantic (roles):
  color-background:       — page background
  color-surface:          — card, panel, modal backgrounds
  color-surface-raised:   — elevated surfaces (dropdowns, tooltips)
  color-border:           — default borders and dividers
  color-border-strong:    — emphasis borders
  color-text-primary:     — body text
  color-text-secondary:   — supporting text, labels
  color-text-muted:       — placeholders, disabled
  color-interactive:      — primary action color (links, CTAs)
  color-interactive-hover:
  color-destructive:      — errors, delete actions
  color-success:
  color-warning:
```

Choose a dominant hue that fits the emotional register. Commit to it. One strong accent outperforms a timid multi-color palette.

#### Spacing Scale (8-point grid)

All spacing is a multiple of 4 or 8. No arbitrary values.

```
space-1:  4px
space-2:  8px
space-3:  12px
space-4:  16px
space-6:  24px
space-8:  32px
space-12: 48px
space-16: 64px
space-24: 96px
```

#### Type Scale

Base: 16px. Scale ratio: 1.25 (Major Third) for dense UIs, 1.333 (Perfect Fourth) for expressive layouts.

```
text-xs:   12px / 1.5 line-height / 400 weight
text-sm:   14px / 1.5 / 400
text-base: 16px / 1.6 / 400
text-lg:   20px / 1.4 / 500
text-xl:   25px / 1.3 / 600
text-2xl:  31px / 1.2 / 600
text-3xl:  39px / 1.1 / 700
text-4xl:  49px / 1.05 / 700
```

Font pairing: one distinctive display face (headings), one refined body face. Avoid Inter, Roboto, Arial, system-ui as defaults — choose something with optical personality appropriate to the emotional register.

#### Border Radius

Commit to one radius scale, not a mix:

```
radius-sm:   4px   — inputs, badges
radius-md:   8px   — cards, buttons
radius-lg:   12px  — panels, modals
radius-full: 9999px — pills, avatars
```

#### Shadow Scale

```
shadow-sm:  0 1px 2px rgba(0,0,0,0.05)
shadow-md:  0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.04)
shadow-lg:  0 10px 15px rgba(0,0,0,0.1), 0 4px 6px rgba(0,0,0,0.05)
shadow-xl:  0 20px 25px rgba(0,0,0,0.1), 0 10px 10px rgba(0,0,0,0.04)
```

### Step 2b — Review the plan against the brief, before writing

Draft the token system first, plus a one-sentence layout concept with an ASCII wireframe (state alignment — left/center/justified — explicitly) and a sentence or two on what makes it specific to this brief. Then check the draft against the Calibration list: does any part read as the generic default you'd produce for any similar brief? If so, revise it and note what changed and why. Only then write the guideline.

### Step 3 — Write meta/design_guideline.md

```markdown
# Design Guidelines: [Project Name]

## Aesthetic Direction
[Emotional register, tone, references — 2-3 sentences]

## Color System

### Primitives
[list raw values]

### Semantic Tokens
[list semantic mappings as CSS custom properties]

## Spacing
[8-point scale as CSS custom properties]

## Typography
Display font: [name] — [why it fits the aesthetic]
Body font: [name] — [why it pairs well]

[type scale as CSS custom properties]

## Border Radius
[scale as CSS custom properties]

## Shadows
[scale as CSS custom properties]

## Component Patterns
[Key patterns: how buttons look, how cards are structured, how forms behave, how navigation is handled — specific enough to implement consistently]

## Motion
[Easing preferences, duration scale, which interactions get animation vs. which stay static]

## Writing
[Voice: active, plain verbs, sentence case — see "Writing in the design" below]

## Anti-Patterns for This Project
[Project-specific things to avoid, derived from the aesthetic direction and references]
```

---

## Mode B — Implement UI

### Step 1 — Load design context

If `meta/design_guideline.md` exists: read it fully before writing any code.

If it doesn't exist: run the creative direction phase below, establish a minimal token set, then implement.

### Step 2 — Creative direction (if no guideline exists)

Understand the context and commit to a clear aesthetic direction:
- **Purpose**: What problem does this interface solve? Who uses it?
- **Tone**: Choose deliberately — brutally minimal, maximalist, retro-futuristic, luxury/refined, editorial, brutalist, soft/pastel, industrial, playful. Execute the direction with precision. Bold maximalism and refined minimalism both work — intentionality is what matters, not intensity.
- **Differentiation**: What makes this memorable? What's the one thing a user will remember?

### Step 3 — Build order

Always follow this sequence. Never design all layers at once.

1. **Token foundation** — define color, spacing, type, radius as CSS custom properties or design tokens
2. **Layout structure** — establish the grid, regions, and major composition before any components
3. **Typography hierarchy** — set heading, body, label, and caption styles
4. **Component patterns** — buttons, inputs, cards, navigation
5. **Visual atmosphere** — backgrounds, textures, shadows, depth
6. **Motion** — page load, transitions, micro-interactions last

### Step 4 — Implementation standards

**Typography**
- Always set a type scale, never arbitrary font sizes
- Minimum body contrast 4.5:1 (WCAG AA)
- Use `clamp()` for fluid responsive type
- Line lengths 60-80 characters for readable body text

**Spacing**
- All spacing from the 8-point grid — no arbitrary px values
- Generous whitespace signals confidence; cramped spacing signals cheapness

**Color**
- Define semantic tokens as CSS custom properties, use them everywhere — never hardcode hex values in components
- One dominant accent, used consistently for interactive elements

**Motion**
- One well-orchestrated page load with staggered reveals creates more delight than scattered micro-interactions
- Prefer `ease-out` for entrances, `ease-in` for exits, `ease-in-out` for transitions
- Duration: 150ms micro, 250ms standard, 400ms emphasis — nothing slower unless intentional

**Backgrounds and atmosphere**
- Create depth rather than defaulting to solid colors
- Gradient meshes, noise textures, geometric patterns, layered transparencies — match the aesthetic
- Atmospheric backgrounds are often the single highest-impact detail

**CSS specificity** — watch type-based (`.section`) and element-based (`.cta`) selectors silently cancelling each other, especially on spacing between sections.

Check the build against the **Calibration** list above before calling it done.

### Restraint and self-critique

Spend boldness in one place — let one element be memorable, keep everything around it quiet, cut decoration that doesn't serve the brief. Build to a quality floor without announcing it: responsive to mobile, visible keyboard focus, reduced-motion respected. Take screenshots to review your own work when the environment supports it (via the `playwright-utility` skill) — a picture catches what a token list can't.

### Writing in the design

Words are design content, not decoration. Name things by what a user understands, not by how the system is built ("notifications," not "webhook config"). Active voice as default — a button labeled "Save changes" produces a toast that says "Saved," the same verb through the whole flow. Errors state what happened and how to fix it, in the interface's voice, never vague and never apologetic. An empty state is an invitation to act, not just an absence.

### Step 5 — Output

Produce complete, working code. Match implementation complexity to the aesthetic vision — maximalist designs need elaborate code; minimalist designs need restraint and precision. Elegance comes from executing the chosen vision well, not from adding more.

For React: use CSS custom properties or a token-aware utility system (Tailwind with CSS vars, styled-components with a theme). Never hardcode values inline. No default exports except the app root.

For HTML/CSS: CSS custom properties in `:root`, semantic class names, no magic numbers.
