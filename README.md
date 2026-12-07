# Storefronts

A showcase of seven example websites for food & drink businesses (restaurants, bakeries, ice cream shops, juice bars), deployed together as **one** Vercel project.

To show contact buttons on the showcase, add your email and/or WhatsApp number to `showcase.contact` in `sites.config.mjs`.

| Link | Folder | Site |
|---|---|---|
| `/` | `showcase/` | Showcase page with all sites |
| `/crav/` | `Burger/` | CRAV — smash burgers |
| `/butterly/` | `Cookie-1/` | Butterly — butter cookies |
| `/gelato-lab/` | `Ice-cream-1/` | Gelato Lab — artisan gelato |
| `/melto/` | `Ice-cream-2/` | Melto — wrapped ice cream cones |
| `/moo-moo/` | `Milk-1/` | Moo-Moo — oat milk |
| `/poke-pal/` | `Restaurant-1/` | Poke Pal — build your poke bowl |
| `/blendy/` | `Smoothie-1/` | Blendy — real fruit smoothies |

Every site has its own favicon, app icon, and share preview (image, title and description show
up when the link is pasted in WhatsApp, iMessage, Slack, X, LinkedIn, etc.).

## How it works

- `sites.config.mjs` — the list of sites (link, name, category, description, colours).
- `build.mjs` — copies everything into `dist/`, adds the favicon, manifest and share tags to each
  site, builds the showcase cards, `sitemap.xml`, `robots.txt` and the 404 page. No dependencies.
- Each site folder holds its own `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`,
  `icon-512.png` and `og.jpg` (1200×630 preview image). Replace any of them to change it.
- Share previews need the full domain. On Vercel it is filled in automatically
  (`VERCEL_PROJECT_PRODUCTION_URL`), including a custom domain once you add one: redeploy after adding it.

## Preview locally

```bash
npm run preview
```

Then open http://127.0.0.1:4321

## Deploy to Vercel

**Option A — from GitHub (recommended, auto-deploys on every push)**

1. Create an empty repo on GitHub, then in this folder:
   ```bash
   git init && git add . && git commit -m "Storefronts" && git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git && git push -u origin main
   ```
2. Go to https://vercel.com/new, import the repo, leave every setting as is, click **Deploy**.

**Option B — from your terminal**

```bash
npx vercel --prod
```

Answer the questions with the defaults (it reads `vercel.json`).

## Add another website later

1. Drop its folder here (it needs an `index.html`).
2. Add the five icon/preview files listed above to it.
3. Add an entry to `sites.config.mjs`, then push / redeploy.
