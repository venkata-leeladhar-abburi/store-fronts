// Builds the deployable site into ./dist (no dependencies, plain Node 18+).
//
//   dist/index.html        the showcase page
//   dist/<slug>/           each website, with favicon, manifest and share tags added
//   dist/sitemap.xml, robots.txt, 404.html
//
// Share previews need full URLs (https://domain/crav/og.jpg). On Vercel the domain comes
// from VERCEL_PROJECT_PRODUCTION_URL automatically. Set SITE_URL to override it,
// e.g. SITE_URL=https://example.com node build.mjs

import { cp, mkdir, readFile, rm, writeFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { showcase, sites } from './sites.config.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT = join(ROOT, 'dist');

const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/+$/, '');

// Never deployed, in any site folder.
const ALWAYS_SKIP = new Set([
  '.claude', '.git', '.DS_Store', 'node_modules', '.playwright-mcp',
  'package.json', 'package-lock.json', 'README.md', '.gitignore', '.vercelignore',
]);

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function exists(p) {
  try { await stat(p); return true; } catch { return false; }
}

function headTags({ url, title, description, siteName, color, imageAlt }) {
  const image = `${url}og.jpg`;
  return `
<!-- share + icons (added by build.mjs) -->
<link rel="canonical" href="${url}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<meta name="theme-color" content="${esc(color)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(siteName)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(imageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${image}">
`;
}

// Remove the tags we add, so nothing is duplicated or contradicts the new ones.
function stripOldTags(html) {
  return html
    .replace(/[ \t]*<link\b[^>]*rel=["'](?:icon|shortcut icon|apple-touch-icon|manifest|canonical)["'][^>]*>\s*\n?/gi, '')
    .replace(/[ \t]*<meta\b[^>]*(?:property|name)=["'](?:og|twitter):[^"']*["'][^>]*>\s*\n?/gi, '')
    .replace(/[ \t]*<meta\b[^>]*name=["']theme-color["'][^>]*>\s*\n?/gi, '');
}

function manifest({ name, startUrl, color, background }) {
  return JSON.stringify(
    {
      name,
      short_name: name,
      start_url: startUrl,
      scope: startUrl,
      display: 'standalone',
      theme_color: color,
      background_color: background,
      icons: [
        { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml' },
        { src: 'apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  );
}

const REQUIRED = ['index.html', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'icon-512.png', 'og.jpg'];

async function buildSite(site) {
  const src = join(ROOT, site.dir);
  const dest = join(OUT, site.slug);
  for (const f of REQUIRED) {
    if (!(await exists(join(src, f)))) throw new Error(`${site.dir}/${f} is missing`);
  }
  const skip = new Set([...ALWAYS_SKIP, ...(site.exclude || [])]);
  await cp(src, dest, { recursive: true, filter: (p) => !skip.has(basename(p)) });

  const htmlPath = join(dest, 'index.html');
  let html = stripOldTags(await readFile(htmlPath, 'utf8'));
  const title = (html.match(/<title>([^<]*)<\/title>/i)?.[1] || site.name).trim();
  const url = `${SITE_URL}/${site.slug}/`;

  if (!/<meta\b[^>]*name=["']description["']/i.test(html)) {
    html = html.replace(/<\/title>/i, `</title>\n<meta name="description" content="${esc(site.shareDescription)}">`);
  }
  html = html.replace(
    /<\/head>/i,
    headTags({
      url,
      title,
      description: site.shareDescription,
      siteName: site.name,
      color: site.color,
      imageAlt: `${site.name}: ${site.category} website`,
    }) + '</head>',
  );
  await writeFile(htmlPath, html);
  await writeFile(
    join(dest, 'site.webmanifest'),
    manifest({ name: site.name, startUrl: `/${site.slug}/`, color: site.color, background: site.background }),
  );
  return { ...site, title, url };
}

function card(site, i) {
  const n = String(i + 1).padStart(2, '0');
  const eager = i < 3;
  return `
      <li class="card" id="${site.slug}" style="--brand:${esc(site.color)}">
        <a class="card-shot" href="/${site.slug}/" aria-label="View the ${esc(site.name)} example">
          <img src="/${site.slug}/og.jpg" width="1200" height="630" alt="${esc(site.name)} example website homepage" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
        </a>
        <div class="card-body">
          <div class="card-top">
            <span class="card-num">${n}</span>
            <span class="card-kind"><img src="/${site.slug}/favicon.svg" width="18" height="18" alt="">${esc(site.category)}</span>
          </div>
          <h2 class="card-name"><a href="/${site.slug}/">${esc(site.name)}</a></h2>
          <p class="card-text">${esc(site.description)}</p>
          <div class="card-actions">
            <a class="btn btn-solid" href="/${site.slug}/">View example <span aria-hidden="true">↗</span></a>
            <button class="btn btn-ghost" type="button" data-share="/${site.slug}/" data-title="${esc(site.title)}">Share link</button>
            <span class="card-path">/${site.slug}</span>
          </div>
        </div>
      </li>`;
}

function contactButtons(contact = {}) {
  const msg = encodeURIComponent('Hi! I saw your example websites and would like one for my business.');
  const out = [];
  if (contact.whatsapp) out.push(`<a class="btn btn-light" href="https://wa.me/${contact.whatsapp.replace(/\D/g, '')}?text=${msg}" target="_blank" rel="noopener">Message on WhatsApp</a>`);
  if (contact.email) out.push(`<a class="btn btn-outline-light" href="mailto:${esc(contact.email)}?subject=${encodeURIComponent('A website for my business')}&body=${msg}">Send an email</a>`);
  if (!out.length) out.push(`<button class="btn btn-light" type="button" data-share="/" data-title="${esc(showcase.title)}">Share these examples</button>`);
  return out.join('\n          ');
}

async function buildShowcase(built) {
  const dir = join(ROOT, 'showcase');
  await cp(dir, OUT, { recursive: true, filter: (p) => !ALWAYS_SKIP.has(basename(p)) });
  const url = `${SITE_URL}/`;
  const tags = headTags({
    url,
    title: showcase.title,
    description: showcase.description,
    siteName: showcase.name,
    color: showcase.themeColor,
    imageAlt: `${showcase.name}: ${built.length} example websites for food and drink businesses`,
  })
    .replaceAll('href="favicon', 'href="/favicon')
    .replaceAll('href="apple-touch', 'href="/apple-touch')
    .replaceAll('href="site.webmanifest', 'href="/site.webmanifest');

  for (const page of ['index.html', '404.html']) {
    const p = join(OUT, page);
    if (!(await exists(p))) continue;
    let html = await readFile(p, 'utf8');
    html = html
      .replace('<!--SHARE-->', page === 'index.html' ? tags : tags.replace(/<link rel="canonical"[^>]*>\n/, ''))
      .replace('<!--CARDS-->', built.map(card).join(''))
      .replace(
        '<!--INDEX-->',
        built
          .map((s) => `<li><a href="#${s.slug}"><img src="/${s.slug}/favicon.svg" width="26" height="26" alt="">${esc(s.name)}</a></li>`)
          .join('\n        '),
      )
      .replace('<!--CONTACT-->', contactButtons(showcase.contact))
      .replaceAll('<!--COUNT-->', String(built.length))
      .replaceAll('<!--YEAR-->', String(new Date().getFullYear()));
    await writeFile(p, html);
  }
  await writeFile(
    join(OUT, 'site.webmanifest'),
    manifest({ name: showcase.name, startUrl: '/', color: showcase.themeColor, background: showcase.themeColor }),
  );
}

async function main() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  const slugs = new Set();
  const built = [];
  for (const site of sites) {
    if (slugs.has(site.slug)) throw new Error(`Duplicate slug: ${site.slug}`);
    slugs.add(site.slug);
    built.push(await buildSite(site));
  }
  await buildShowcase(built);

  const today = new Date().toISOString().slice(0, 10);
  const urls = [`${SITE_URL}/`, ...built.map((s) => s.url)];
  await writeFile(
    join(OUT, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  await writeFile(
    join(OUT, 'robots.txt'),
    `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`,
  );

  console.log(`Built ${built.length} sites + showcase into dist/`);
  console.log(SITE_URL ? `Share links use ${SITE_URL}` : 'No SITE_URL set: share tags use relative links (fine for local preview).');
  if (!showcase.contact?.email && !showcase.contact?.whatsapp) console.log('Tip: add your email or WhatsApp to showcase.contact in sites.config.mjs to show contact buttons.');
  for (const s of built) console.log(`  ${s.url.padEnd(SITE_URL.length + 16)} ← ${s.dir}/`);
}

main().catch((err) => {
  console.error(`Build failed: ${err.message}`);
  process.exit(1);
});
