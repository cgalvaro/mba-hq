# mba-hq

The app behind an MBA preparation dashboard: three tracks (an excellence scholarship, the GMAT, the MBA applications), a plan, a document library and a GMAT study module. Served by GitHub Pages.

## Public repo, private content

This repository is public. It holds only code, the GMAT study material (`content/gmat/`), the photos and test fixtures. Every personal page and data file lives in the private repo `cgalvaro/daro-db`, folder `mba-hq/`, and the app loads it in the browser after sign-in.

- Never add personal content here: no profile, drafts, strategy, school verdicts, tasks, deadlines, scores, names of employers or clients. If a change needs real content, it goes to `daro-db/mba-hq/` (its own `CLAUDE.md` has the content contract and the rules).
- Test fixtures (`tests/fixtures/`) are made up and stay neutral.
- Never commit a token. Never publish a local build (`local/`): it embeds the content.

## How it works

- `npm run build` writes the public page, `dist/index.html`: engine, CSS, photos and the study summary inlined, no content. It asks for a GitHub fine-grained token (kept in the browser only), reads the tree of `daro-db/mba-hq` on `main` through the GitHub REST API, downloads the `.md` and `.yaml` files (cached in IndexedDB by blob sha) and compiles them in the browser with `tools/lib/compile.ts`, the same code the build and the validator use. The CSP allows network requests to `api.github.com` only.
- `npm run build:local` embeds a content checkout (default `../daro-db/mba-hq`, or `MBA_HQ_CONTENT`) into `local/index.html`: no sign-in, works offline from `file://`.
- `npm run validate` checks a content checkout against the contract (same default path, or `--root <dir>`).
- `.github/workflows/pages.yml` builds and deploys `dist/` on every push to `main`, and refuses to deploy a page that embeds content.

## Layout

- `engine/src/`: the Preact app. `core/` pure logic, `ui/` views (`signin.tsx` is the gate), `remote/github.ts` the content loader, `styles.css` the design system.
- `engine/assets/photos/`: WebP photos, `manifest.json`, `SOURCES.md`. Photo rules: Wikimedia Commons only, public domain, CC0, CC BY or CC BY-SA; no photos centred on identifiable people; every file credited in `SOURCES.md`. Originals stay in `.work/photos/` (not committed); `npm run photos` rebuilds them. Keep the photos under about 900 KB in the page.
- `tools/schema/`: the content contract as zod schemas. `tools/lib/compile.ts`: content tree to app data (browser-safe). `tools/lib/load.ts`: the same from disk. `tools/build/`, `tools/validate/`: the commands.
- `study/` and `content/gmat/`: the GMAT study module, built to `dist/gmat/index.html`. See `docs/GMAT-STUDY.md`.
- `tests/`: vitest tests and fixtures.

## Commands

```
npm ci
npm run check          typecheck, tests, GMAT validation, public build (run before finishing)
npm run validate       validate the content in ../daro-db/mba-hq
npm run build:local    full offline page with the content embedded, in local/
```

## Writing style

English in code, UI and docs. Plain and direct, short sentences, no filler, no em dashes. Conversation with the owner is in Spanish.
