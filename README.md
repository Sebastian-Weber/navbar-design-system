# Navbar Design System

A token-based design system grown from a reviewed navbar redesign. The starting point is the navbar from [figma-make-redesign-navbar](https://github.com/Sebastian-Weber/figma-make-redesign-navbar): Figma Make generated a first draft, I reviewed and refined it ([case study](https://sebastian-weber.github.io/figma-make-redesign-navbar/case-study.html)). This repo turns its hard-coded colours into design tokens and puts the shadcn/ui components from the same template on those tokens.

Built with Claude (Claude Code): Claude writes the code, the gate checks it, I review and merge.

## Tokens

Three tiers in DTCG format, built with Style Dictionary:

```
tokens/primitive.json          Tier 1: palette (--palette-*), raw values by hue and step
tokens/semantic/brand.json     Tier 2: roles (--color-*): surfaces, text on navy, accent, borders
tokens/semantic/shadcn.json    Tier 2: shadcn/ui variables (--primary, --ring …) in light and dark mode
tokens/component/navbar.json   Tier 3: navbar (--navbar-*)
        │  npm run tokens
        ▼
src/styles/tokens.css          :root variables (generated, never edit by hand)
src/styles/tokens-dark.css     .dark variables (generated)
tokens/build/tokens.json       flat list for scripts and Storybook (generated)
```

The palette has its own namespace so it never collides with Tailwind's built-in `--color-*` palette. `NavbarC.tsx` contains no raw colours; it reads `--navbar-*` through a small helper `t("name")`.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Demo page with the navbar |
| `npm run tokens` | Builds the tokens |
| `npm run storybook` | Navbar, shadcn components and the token page; Theme switch in the toolbar |
| `npm run gate` | Everything below; one failing check stops a merge |

The gate runs:
- **Drift**: a fresh token build must match the committed output
- **Token references**: every `--navbar-*`, `--color-*` and `--palette-*` the code names exists
- **Colour budget**: raw colours (hex, rgb(a), oklch) in active code may not exceed `scripts/colour-budget.json` (only goes down)
- **Contrast**: every pair in `tokens/contrast-pairs.json` against WCAG 2.2 AA, transparent colours composited over their background
- **Typecheck**: all components, including the shadcn ones the app does not use yet (a missing package shows up here)
- **Build**: app and Storybook
- **Accessibility**: axe on every story, shadcn stories in light and dark mode

Failures that already existed are recorded with a date (`knownFailure` in `contrast-pairs.json`, `scripts/a11y-known.json`). They are reported, not blocking; anything new fails. The a11y check needs a browser once: `npx playwright install chromium`.

## Known findings

- Six white text levels on navy (0.90, 0.88, 0.82, 0.72, 0.55, 1.0) and four border levels (0.07 to 0.04): candidates to merge
- Logo link and the close button of the mobile menu have no accessible name
- From the shadcn template: muted text on muted surfaces (4.06:1) and the dark destructive colours (2.63:1) miss AA
- Chart colours are still the template's

## Credits

shadcn/ui components (MIT) and Unsplash photos, see [ATTRIBUTIONS.md](./ATTRIBUTIONS.md).
