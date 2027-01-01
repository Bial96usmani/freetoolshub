# FreeToolsHub

**Private tools that finish the job.**

Free, browser-based utilities for text, images, PDFs, converters, and developer work. Files and pasted data are processed locally in your browser — nothing is uploaded to FreeToolsHub servers.

Live site: [https://freetoolshub-442.pages.dev](https://freetoolshub-442.pages.dev)

## Stack

- [Astro 7](https://astro.build/) (static)
- TypeScript
- Custom CSS (light/dark)
- [Cloudflare Pages](https://pages.cloudflare.com/) (free `pages.dev` subdomain)

## Development

```bash
npm install
npm run dev          # http://localhost:4321
npm test             # unit tests (vitest)
npm run build        # output to dist/
npm run preview      # serve dist/
```

Integration and functional checks (all 20 tools, dist SEO shell):

```bash
npm run qa
```

## Project layout

- `src/data/tools.ts` — tool metadata, SEO copy, categories
- `src/scripts/tools/` — client-side tool logic
- `src/lib/` — shared pure functions (tested with vitest)
- `public/` — static assets, `robots.txt`, `ads.txt`, security headers

## Deployment (Cloudflare Pages)

### Option A — Wrangler (direct upload)

1. Create an API token with **Cloudflare Pages — Edit** (or use `wrangler login` interactively).
2. Set `CLOUDFLARE_API_TOKEN` in your environment.
3. Build and deploy:

```bash
npm run build
npx wrangler pages deploy dist --project-name freetoolshub
```

### Option B — Git-connected Pages

1. Push this repo to GitHub (see below).
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Production branch: `main`

## GitHub

Public repository: [https://github.com/Bial96usmani/freetoolshub](https://github.com/Bial96usmani/freetoolshub)

`master` is pushed to `origin`. `githubUrl` in `src/data/site.ts` is set to that repository URL. The live contact page on https://freetoolshub-442.pages.dev/contact/ shows the repo link.

## Search Console and Bing (manual)

Do not treat this as already submitted. Add a **URL-prefix** property for:

`https://freetoolshub-442.pages.dev`

Then submit this sitemap:

`https://freetoolshub-442.pages.dev/sitemap.xml`

`sitemap-index.xml` remains available at `https://freetoolshub-442.pages.dev/sitemap-index.xml`.

- Google: https://search.google.com/search-console → Add property → URL prefix → verify → Sitemaps → submit `sitemap.xml`
- Bing: https://www.bing.com/webmasters → Add site → verify (or import from Search Console) → Sitemaps → submit the same sitemap URL

## Google AdSense

Ad slots and `ads.txt` placeholder are in place. Ads are **disabled** until you set `adsEnabled: true` in `src/data/site.ts`. Do not apply for AdSense until you authorize it.

## License

All rights reserved unless you add a license file.