import { createServer, defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Render Home and About at build time, with their full styles available on the
// first paint. The deployed site remains static and needs no rendering server.
function inlineStyles(): Plugin {
  let outDir = '';
  let root = '';
  return {
    name: 'inline-global-styles',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const htmlPath = path.join(outDir, 'index.html');
      let html = await readFile(htmlPath, 'utf8');
      const links = Array.from(html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g));
      for (const [tag] of links) {
        const href = tag.match(/href="([^"]+)"/)?.[1];
        if (!href?.startsWith('/assets/')) continue;
        const css = await readFile(path.join(outDir, href.slice(1)), 'utf8');
        html = html.replace(tag, `<style>${css}</style>`);
      }
      const renderer = await createServer({
        root,
        configFile: false,
        mode: 'production',
        plugins: [react()],
        resolve: { alias: { '@': path.resolve(root, 'src') } },
        server: { middlewareMode: true, hmr: false, watch: null },
      });
      try {
        const { renderPage } = await renderer.ssrLoadModule('/src/prerender.tsx');
        for (const pathname of ['/', '/about']) {
          const markup = await renderPage(pathname);
          let page = html.replace('<div id="root"></div>', () =>
            `<div id="root" data-prerendered="${pathname}">${markup}</div>`,
          );
          // Hide a fallback snapshot on direct visits to an unrendered route.
          const guard = `<script>if((location.pathname.replace(/\\/+$/,"")||"/")!==${JSON.stringify(pathname)})document.documentElement.dataset.clientRoute="";</script><style>html[data-client-route] #root[data-prerendered]{visibility:hidden}</style>`;
          page = page.replace('</head>', `<meta name="build-revision" content="montessori-20261202-about-v2">${guard}</head>`);
          if (pathname === '/about') {
            page = page.replace(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/g, '');
            page = page.replace('</head>', `<link rel="preload" as="image" type="image/avif" href="/assets/school-campus-700.avif" imagesrcset="/assets/school-campus-320.avif 320w, /assets/school-campus-560.avif 560w, /assets/school-campus-700.avif 700w" imagesizes="(min-width: 1024px) calc((100vw - 280px) / 2), (min-width: 768px) calc(100vw - 156px), (min-width: 640px) calc(100vw - 100px), calc(100vw - 92px)" fetchpriority="high"></head>`);
          }
          const target = pathname === '/' ? htmlPath : path.join(outDir, 'about.html');
          await mkdir(path.dirname(target), { recursive: true });
          await writeFile(target, page);
          if (pathname === '/about') {
            // Support both Vite preview's /about.html resolution and directory hosts.
            await mkdir(path.join(outDir, 'about'), { recursive: true });
            await writeFile(path.join(outDir, 'about', 'index.html'), page);
          }
        }
      } finally {
        await renderer.close();
      }
    },
  };
}


export default defineConfig({
  plugins: [react(), tailwindcss(), inlineStyles()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          if (
            id.includes('react-router-dom') ||
            id.includes('react-router') ||
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/')
          ) {
            return 'vendor';
          }
        },
      },
    },
  },
});
