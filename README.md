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

Optional integration checks (PDF merge/split logic, dist SEO shell):

```bash
node scripts/qa-integration.mjs
node scripts/check-dist.mjs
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

`gh` is not required. Create a repository on GitHub, then:

```bash
git init
git config user.name "Your Name"
git config user.email "you@example.com"
git add .
git commit -m "Initial FreeToolsHub site"
git branch -M main
git remote add origin https://github.com/YOUR_USER/freetoolshub.git
git push -u origin main
```

Update `src/data/site.ts` with `githubUrl` after the repo exists.

## Google AdSense

Ad slots and `ads.txt` placeholder are in place. Ads are **disabled** until you set `adsEnabled: true` in `src/data/site.ts`. Do not apply for AdSense until you authorize it.

## License

All rights reserved unless you add a license file.