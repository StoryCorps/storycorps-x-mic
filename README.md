# StoryCorps × More in Common

Companion microsite for the StoryCorps × More in Common report. Built with SvelteKit and deployed as a static site.

## Development

```sh
npm install
npm run dev
```

```sh
npm run build
npm run preview
```

## Deploy (GitHub Pages)

The site is published from the `docs/` folder on `main` to:

https://sharedpurpose.storycorps.org/

```sh
make github
```

That builds with an empty `BASE_PATH` (custom-domain root), copies `build/` → `docs/`, writes `docs/CNAME`, adds `.nojekyll`, commits, and pushes. In the repo settings, set Pages source to **Deploy from a branch** → `main` / `/docs`, and custom domain to `sharedpurpose.storycorps.org`.

For the project URL (`https://storycorps.github.io/storycorps-x-mic/`) instead: `make github BASE_PATH=/storycorps-x-mic`.

Canonical and social-share (Open Graph / Twitter) URLs are absolute and default to `https://sharedpurpose.storycorps.org` (`src/lib/site.ts`). If the site is served from another origin, set `VITE_SITE_URL` at build time, e.g. `VITE_SITE_URL=https://storycorps.github.io make github BASE_PATH=/storycorps-x-mic`. The share image is `static/media/og/share.jpg` (1200×630).

## Copy

Site copy is authored in ArchieML and loaded at build time from `src/content/copy.aml`.

**Source of truth:** [StoryCorps × More in Common — web copy (Google Doc)](https://docs.google.com/document/d/1Y8958c-axEqEOVjDJdRsMdWQqbgJsOw6K5MGqMSVizE/edit?usp=sharing)

Sync the local fixture after editing the doc (doc must be shared as “Anyone with the link can view”):

```sh
npm run gdoc
```

That runs `tasks/fetch-google.js` using `google.config.js` and writes `src/content/copy.aml`.

## Project layout

| Path | Purpose |
| --- | --- |
| `src/routes/` | Home scrolly report and `/videos` collection |
| `src/content/copy.aml` | ArchieML copy fixture (from the Google Doc) |
| `src/content/layout.json` | Section presentation / media layout |
| `src/lib/components/` | Report sections and shared UI |
| `static/media/` | Optimized images, video, and brand assets |
| `admin/` | Client source materials (not part of the web build) |

## Stack

- SvelteKit with `@sveltejs/adapter-static`
- ArchieML (`archieml`) for copy
- `BASE_PATH` for subdirectory hosting
