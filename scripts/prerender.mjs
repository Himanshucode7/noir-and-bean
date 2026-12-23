#!/usr/bin/env node
/**
 * prerender.mjs — the last step of `npm run build`.
 *
 * Renders each page with the server bundle (dist-ssr/entry-server.js) and writes the markup
 * into the matching file in dist/, so every page arrives as finished HTML: fast to paint,
 * readable without JavaScript, and hydrated by React in the browser. The server bundle is
 * deleted afterwards; dist/ is the only thing to deploy.
 */
import { readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// React chooses its production build from NODE_ENV when it is first loaded, so set it before importing.
process.env.NODE_ENV ??= 'production'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const SSR = path.join(ROOT, 'dist-ssr')
const PLACEHOLDER = '<!--app-html-->'

const PAGES = [
  { page: 'home', file: 'index.html' },
  { page: 'menu', file: 'menu.html' },
  { page: 'notFound', file: '404.html' },
]

const entry = path.join(SSR, 'entry-server.js')
if (!existsSync(entry)) {
  console.error('prerender: dist-ssr/entry-server.js is missing. Run the full `npm run build`.')
  process.exit(1)
}

const { render } = await import(pathToFileURL(entry).href)
const started = performance.now()

for (const { page, file } of PAGES) {
  const target = path.join(DIST, file)
  const html = await readFile(target, 'utf8')
  if (!html.includes(PLACEHOLDER)) {
    console.error(`prerender: ${file} has no ${PLACEHOLDER} placeholder (already prerendered?).`)
    process.exit(1)
  }
  const markup = await render(page)
  await writeFile(target, html.replace(PLACEHOLDER, () => markup))
  console.log(`prerender: ${file.padEnd(11)} ${(Buffer.byteLength(markup) / 1024).toFixed(1)} kB of markup`)
}

await rm(SSR, { recursive: true, force: true })
console.log(`prerender: done in ${((performance.now() - started) / 1000).toFixed(1)}s`)
