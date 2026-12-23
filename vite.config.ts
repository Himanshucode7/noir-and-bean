import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
import { siteHead } from './build/site-head.ts'

/**
 * Two pages and a 404, all prerendered to static HTML by scripts/prerender.mjs:
 *   /          index.html  (the house: every section, with motion)
 *   /menu      menu.html   (the full menu for table QR codes, no animation libraries)
 *   404        404.html    (static, no JavaScript)
 */
export default defineConfig(({ isSsrBuild }) => ({
  appType: 'mpa',
  plugins: [react(), tailwindcss(), siteHead()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Bundle every dependency into the server build: gsap, @gsap/react and lenis do not all ship Node-ready ESM.
  ssr: { noExternal: true },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  build: {
    assetsDir: '_app',
    copyPublicDir: !isSsrBuild,
    cssMinify: 'lightningcss',
    rolldownOptions: isSsrBuild
      ? undefined
      : {
          input: {
            home: fileURLToPath(new URL('./index.html', import.meta.url)),
            menu: fileURLToPath(new URL('./menu.html', import.meta.url)),
            notFound: fileURLToPath(new URL('./404.html', import.meta.url)),
          },
        },
  },
}))
