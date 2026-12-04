# Power Design · demo

A small, complete design system loop: **Figma → pull request → code and documentation**.

| Part | Where | What it does |
| --- | --- | --- |
| Design tokens | `tokens/tokens.json` | W3C design tokens exported from the Figma variables. `npm run tokens` turns them into CSS variables. |
| React components | `src/components` | `Button`, `Badge`, `Input`, built with React + Vite, styled only with the tokens. |
| Package | `npm run build:lib` → `dist/lib` | What product teams install: `import { Button } from '@power-design/react'`. |
| Documentation | `docs/components`, `docs/pages` | Written by designers in Figma with the plugin, one JSON file per component or page. |
| Site | `npm run build:site` → `dist/site` | Public documentation with live components, published on GitHub Pages. Also serves `api/content.json` for the Figma plugin. |
| Checks | `.github/workflows/checks.yml` | On every pull request: token values, documentation rules, types and build. |
| Publishing | `.github/workflows/deploy.yml` | On every merge to `main`: rebuilds and publishes the site. |

## How a change flows

1. A designer changes a variable or edits the documentation in Figma, with the plugin in Edit mode. Nothing is published yet.
2. In the plugin, **Changes → Create pull request** opens a pull request with `tokens/tokens.json`, the documentation JSON and the frame exports.
3. The **Checks** workflow runs. A developer reviews the diff and merges.
4. The **Publish** workflow rebuilds the tokens, the components and the site. Everyone sees the new version.

## Local development

```bash
npm install
npm run dev        # site with live components on http://localhost:5173
npm run check      # documentation rules
npm run build      # tokens + package + site
```
