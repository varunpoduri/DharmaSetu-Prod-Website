import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
// Pure modules (no browser APIs), bundled into this config by esbuild.
import { calculateDayDetails } from './src/utils/vedicCalendar';
import { calculatePanchangExtras, panchangSummary } from './src/utils/panchangExtras';
import { parseDateKey, todayKeyIST, toDateKey, panchangTitle } from './src/routes';

const SITE_NAME = 'Dharma Setu';

/**
 * Public live pages that get their own prerendered index.html and a sitemap entry.
 * Path -> PAGE_META keys in src/routes.ts (first key found wins). Keep in sync with
 * SLUG_TO_ROUTE / PAGE_META there; titles and descriptions are read from that file.
 */
const PRERENDER_PAGES: Record<string, string[]> = {
  '/paroksha-seva': ['divyaMarga'],
  '/dharma-mart': ['mart'],
  '/dharma-gurukul': ['knowledge'],
  '/meditation-zone': ['meditationZone'],
  '/chanting-zone': ['chantingZone'],
  '/daily-sadhana': ['dailySadhana', 'divyaMarga/sadhana'],
  '/vedic-scriptures': ['library'],
  '/vedic-scriptures/rigveda': ['library/rigveda'],
  '/vedic-scriptures/yajurveda': ['library/yajurveda'],
  '/vedic-scriptures/samaveda': ['library/samaveda'],
  '/vedic-scriptures/atharvaveda': ['library/atharvaveda'],
  '/panchang': ['panchang'],
};

function readTemples(): any[] {
  try {
    const temples = JSON.parse(fs.readFileSync(path.resolve(__dirname, './public/data/temples.json'), 'utf-8'));
    return Array.isArray(temples) ? temples.filter(t => t && t.id != null) : [];
  } catch { return []; /* temples list optional */ }
}

/** Reads PAGE_META from src/routes.ts (a TS file can't be imported here at build time). */
function readPageMeta(): Record<string, { title: string; description: string }> {
  const src = fs.readFileSync(path.resolve(__dirname, './src/routes.ts'), 'utf-8');
  const str = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|` + '`[^`]*`';
  const unquote = (raw: string): string => {
    const q = raw[0];
    const inner = raw.slice(1, -1);
    if (q === '`') return inner.replace(/\$\{SITE\}/g, SITE_NAME);
    return inner.replace(/\\(.)/g, '$1');
  };
  const consts: Record<string, string> = {};
  for (const m of src.matchAll(new RegExp(String.raw`const\s+([A-Z_]+)\s*=\s*(${str})\s*;`, 'g'))) consts[m[1]] = unquote(m[2]);
  const value = (raw: string) => (/^['"`]/.test(raw) ? unquote(raw) : consts[raw] ?? '');
  const start = src.indexOf('export const PAGE_META');
  const block = start >= 0 ? src.slice(start, src.indexOf('\n};', start)) : '';
  const entry = new RegExp(String.raw`(?:'([^']+)'|"([^"]+)"|([\w$]+))\s*:\s*\{\s*title:\s*(${str}|[A-Z_]+)\s*,\s*description:\s*(${str}|[A-Z_]+)\s*,?\s*\}`, 'g');
  const meta: Record<string, { title: string; description: string }> = {};
  for (const m of block.matchAll(entry)) meta[m[1] ?? m[2] ?? m[3]] = { title: value(m[4]), description: value(m[5]) };
  return meta;
}

/** Festival names by date ("YYYY-MM-DD") from public/data/festivals.json. */
function readFestivalsByDate(): Record<string, string[]> {
  try {
    const list = JSON.parse(fs.readFileSync(path.resolve(__dirname, './public/data/festivals.json'), 'utf-8'));
    const byDate: Record<string, string[]> = {};
    for (const f of Array.isArray(list) ? list : []) {
      const d = new Date(f?.date);
      if (!f?.name || isNaN(d.getTime())) continue;
      (byDate[toDateKey(d)] ??= []).push(String(f.name));
    }
    return byDate;
  } catch { return {}; /* festivals list optional */ }
}

let panchangCache: { route: string; title: string; description: string }[] | null = null;

/**
 * Panchang day pages (/panchang/YYYY-MM-DD) pre-rendered at build time, from 30 days
 * before to 365 days after the build date in India, with that day's tithi and nakshatra
 * in the description.
 */
function panchangPages() {
  if (panchangCache) return panchangCache;
  const start = parseDateKey(todayKeyIST());
  const festivals = readFestivalsByDate();
  const pages: { route: string; title: string; description: string }[] = [];
  for (let i = -30; start && i <= 365; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12);
    const key = toDateKey(date);
    let description: string;
    try {
      description = panchangSummary(calculateDayDetails(date), calculatePanchangExtras(date));
    } catch {
      description = 'Tithi, nakshatra, yoga, karana, sunrise and sunset, Rahu kaal and Abhijit muhurat for New Delhi (IST).';
    }
    const fest = festivals[key];
    pages.push({ route: `/panchang/${key}`, title: panchangTitle(date), description: fest ? `${fest.join(', ')}. ${description}` : description });
  }
  panchangCache = pages;
  return pages;
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const truncate = (s: string, max = 155) => {
  const clean = s.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > max * 0.6 ? space : cut.length).replace(/[\s,.;:—-]+$/, '')}…`;
};

/** Sets title, description, canonical and Open Graph tags in a built index.html. */
function withHead(html: string, head: { title: string; description: string; url: string; image?: string }) {
  const t = escapeHtml(head.title);
  const d = escapeHtml(head.description);
  const u = escapeHtml(head.url);
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${u}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${u}$2`);
  if (head.image) out = out.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${escapeHtml(head.image)}$2`);
  return out;
}

/**
 * Writes a copy of the built index.html for each public page (and each temple)
 * with the right head tags, so crawlers and link previews see per-page titles
 * without running JavaScript. The app still sets them client-side on navigation.
 * Vercel serves dist/<path>/index.html at /<path> before applying rewrites.
 */
function prerenderPages(siteUrl: string) {
  let outDir = '';
  return {
    name: 'dharmasetu-prerender-pages',
    apply: 'build' as const,
    configResolved(config: any) { outDir = config.build.outDir; },
    writeBundle(this: any) {
      const base = siteUrl.replace(/\/+$/, '');
      const abs = (p: string) => (/^https?:\/\//.test(p) ? p : `${base}${p.startsWith('/') ? '' : '/'}${p}`);
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf-8');
      const ogImage = (template.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
      const defaultImage = ogImage ? abs(ogImage) : undefined;
      const pageTitle = (title: string) => (title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`);
      const write = (route: string, head: { title: string; description: string; image?: string }) => {
        const html = withHead(template, { ...head, url: `${base}${route}`, image: head.image ?? defaultImage });
        const file = route === '/' ? indexPath : path.join(outDir, ...route.split('/').filter(Boolean), 'index.html');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html);
      };

      const meta = readPageMeta();
      if (meta.home) write('/', { title: pageTitle(meta.home.title), description: meta.home.description });
      for (const [route, keys] of Object.entries(PRERENDER_PAGES)) {
        const m = keys.map(k => meta[k]).find(Boolean);
        if (!m) { this.warn?.(`prerender: no PAGE_META for ${route}`); continue; }
        write(route, { title: pageTitle(m.title), description: m.description });
      }
      for (const p of panchangPages()) write(p.route, { title: p.title, description: p.description });
      for (const t of readTemples()) {
        const name = String(t.name || 'Temple').trim();
        const text = String(t.history || t.description || meta.templeDetail?.description || '');
        const img = [t.imageUrl, t.image].find((s: any) => typeof s === 'string' && /^(https?:\/\/|\/)/.test(s));
        write(`/temple/${encodeURIComponent(String(t.id))}`, {
          title: `${name} — history and sthala puranam | ${SITE_NAME}`,
          description: truncate(text),
          image: img ? abs(img) : undefined,
        });
      }
    },
  };
}

/**
 * Emits sitemap.xml and robots.txt at build time. The site address comes from
 * SITE_URL, or Vercel's VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL.
 */
function seoFiles(siteUrl: string) {
  return {
    name: 'dharmasetu-seo-files',
    apply: 'build' as const,
    generateBundle(this: any) {
      const base = siteUrl.replace(/\/+$/, '');
      const pages = ['/', ...Object.keys(PRERENDER_PAGES)];
      for (const t of readTemples()) pages.push(`/temple/${encodeURIComponent(String(t.id))}`);
      for (const p of panchangPages()) pages.push(p.route);
      const today = new Date().toISOString().slice(0, 10);
      const urls = pages.map(p => `  <url><loc>${base}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n');
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n` });
    },
  };
}

function mvpDashboardPath(req: any, res: any, next: () => void) {
  const url = (req.url || '').split('?')[0];
  if (url === '/mvp-dashboard' || url.startsWith('/mvp-dashboard/')) {
    res.statusCode = 302;
    res.setHeader('Location', '/admin/mvp-dashboard');
    return res.end();
  }
  if (url === '/admin/mvp-dashboard' || url === '/admin/mvp-dashboard/') req.url = '/admin/mvp-dashboard/index.html';
  next();
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '../', '');
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const siteUrl = env.SITE_URL || process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      // Serve /data as static files in local development as a fallback
      middlewareMode: false,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
        '/ws': {
          target: 'ws://localhost:5000',
          ws: true,
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 4173,
      host: '0.0.0.0',
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        // Single source for the web app manifest (emitted as /manifest.webmanifest and linked automatically).
        manifest: {
          name: 'Dharma Setu',
          short_name: 'Dharma Setu',
          description: 'Bridging Faith & Technology: Paroksha Seva, Dharma Mart, Dharma Gurukul and Meditation Zone.',
          theme_color: '#440523',
          background_color: '#440523',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          orientation: 'any',
          categories: ['lifestyle', 'education'],
          lang: 'en',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Prerendered per-page HTML (dist/<page>/index.html) is for crawlers; the SW serves the root shell.
          globIgnores: ['**/node_modules/**/*', '*/**/index.html'],
          // The MVP dashboard and the API are not part of the single-page app.
          navigateFallbackDenylist: [/^\/admin\//, /^\/mvp-dashboard/, /^\/api\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
          runtimeCaching: [
            {
              urlPattern: /\/data\/.*/,
              // Network first so a deploy's new data shows at once; the cache is the offline fallback.
              handler: 'NetworkFirst',
              options: {
                cacheName: 'dharma-data-cache',
                networkTimeoutSeconds: 4,
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              },
            },
          ],
        },
      }),
      seoFiles(siteUrl),
      prerenderPages(siteUrl),
      // In `vite preview`, serve dist/<path>/index.html at /<path> (no trailing slash) like Vercel does
      {
        name: 'preview-prerendered-pages',
        configurePreviewServer(server) {
          const outDir = server.config.build.outDir;
          server.middlewares.use((req, _res, next) => {
            const url = (req.url || '').split('?')[0];
            if (url.length > 1 && !url.endsWith('/') && !path.extname(url)) {
              const rel = decodeURIComponent(url).replace(/^\/+/, '');
              const file = path.resolve(outDir, rel, 'index.html');
              if (file.startsWith(path.resolve(outDir) + path.sep) && fs.existsSync(file)) req.url = `${url}/index.html`;
            }
            next();
          });
        },
      },
      // Serve the MVP dashboard at /admin/mvp-dashboard in dev and preview (old /mvp-dashboard links redirect there)
      {
        name: 'mvp-dashboard-path',
        configureServer(server) {
          server.middlewares.use(mvpDashboardPath);
        },
        configurePreviewServer(server) {
          server.middlewares.use(mvpDashboardPath);
        },
      },
      // Custom plugin to serve the frontend public data directory at /data/*
      {
        name: 'serve-data-directory',
        configureServer(server) {
          server.middlewares.use('/data', (req, res, next) => {
            const dataDir = path.resolve(__dirname, './public/data');
            const filePath = path.join(dataDir, req.url || '');

            // Security: ensure we don't escape the data directory
            if (!filePath.startsWith(dataDir)) {
              res.statusCode = 403;
              res.end('Forbidden');
              return;
            }

            if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
              const content = fs.readFileSync(filePath);
              const ext = path.extname(filePath).toLowerCase();
              const mimeTypes: Record<string, string> = {
                '.json': 'application/json',
                '.txt': 'text/plain',
                '.html': 'text/html',
              };
              res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(content);
            } else {
              res.statusCode = 404;
              res.end('Not Found');
            }
          });
        },
      },
    ],
    define: {
      // API keys are now handled server-side only. Never expose secrets in the frontend bundle.
      'process.env.NODE_ENV': JSON.stringify(mode),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      }
    },
    build: {
      outDir: path.resolve(__dirname, '../dist'),
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/motion')) {
              return 'vendor';
            }
            if (id.includes('/src/services/aiService')) {
              return 'ai';
            }
            if (id.includes('/src/data/')) {
              return 'data';
            }
          },
        },
      },
    },
  };
});