# mba-hq

A dashboard for an MBA application journey: the GMAT, an excellence scholarship and the applications, with a plan, a document library and a GMAT study module.

The code is public. The content is not: it lives in a private repository and the page loads it in the browser after you sign in with a GitHub fine-grained token. Nothing personal is built into the published page.

## Use it

Open the GitHub Pages site and sign in with a fine-grained token that has access to the content repository only, with **Contents: Read** (Read and write also works). The token stays in your browser; the page only talks to `api.github.com`.

## Build

```
npm ci
npm run check          typecheck, tests, GMAT validation, public build
npm run build          dist/index.html (public, asks for a token) and dist/gmat/index.html
npm run build:local    local/index.html with the content embedded (MBA_HQ_CONTENT, default ../daro-db/mba-hq)
npm run validate       check a content checkout (--root <dir>)
```

Pushes to `main` deploy `dist/` to GitHub Pages (`.github/workflows/pages.yml`). In the repository settings, Pages > Source must be "GitHub Actions".

## How the content is read

The content is a folder of Markdown pages with YAML front matter and a few YAML data files (`data/tasks.yaml`, `deadlines.yaml`, `roadmap.yaml`, `tracks.yaml`, `windows.yaml`, `figures.yaml`, `gmat-log.yaml`). After sign-in the page lists the folder with the Git Trees API, downloads the files it has not seen (cached in IndexedDB by blob sha, so a reload costs two requests) and compiles them with `tools/lib/compile.ts`, the same code the validator uses. Rows that break the schema are left out and logged in the console.

## The page

- **Home**: the next step, the journey to the MBA, one card per track, this week's tasks and open questions.
- **Track pages** (GMAT, Scholarships, MBA, Profile): status, milestones, facts, tasks, dates, charts and the document library.
- **Plan**: the roadmap per track and year, every open question, the strategy documents.
- **Search**: `/` or Ctrl K.
- Ticking a task is saved in this browser only; "Copy for Claude" gives the text to update the tasks file.
- Sign out (top right) forgets the token and the cached files on this device.

Photos come from Wikimedia Commons; credits are in `engine/assets/photos/SOURCES.md` and under Photo credits in the app.
