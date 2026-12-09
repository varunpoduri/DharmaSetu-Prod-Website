import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';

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
      const pages = ['/', '/paroksha-seva', '/dharma-mart', '/dharma-gurukul', '/meditation-zone'];
      try {
        const temples = JSON.parse(fs.readFileSync(path.resolve(__dirname, './public/data/temples.json'), 'utf-8'));
        for (const t of temples) if (t && t.id != null) pages.push(`/temple/${t.id}`);
      } catch { /* temples list optional */ }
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
        manifest: {
          name: 'Dharma Setu',
          short_name: 'DharmaSetu',
          description: 'Sanatana Dharma Digital Public Infrastructure',
          theme_color: '#440523',
          background_color: '#440523',
          display: 'standalone',
          start_url: '/',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // The MVP dashboard and the API are not part of the single-page app.
          navigateFallbackDenylist: [/^\/admin\//, /^\/mvp-dashboard/, /^\/api\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
          runtimeCaching: [
            {
              urlPattern: /\/data\/.*/,
              handler: 'CacheFirst',
              options: {
                cacheName: 'dharma-data-cache',
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              },
            },
          ],
        },
      }),
      seoFiles(siteUrl),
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