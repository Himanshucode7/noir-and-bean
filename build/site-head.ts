/**
 * site-head — writes everything in <head> from src/content/site.config.ts, in dev and in the build:
 * titles, descriptions, Open Graph, icons, the noindex switch, structured data (only when indexable),
 * font and hero-image preloads, and the small boot script that gates the opening animation.
 *
 * In the build it also emits `_headers` (cache and security headers, read by Netlify and Cloudflare;
 * vercel.json repeats them for Vercel) and `site.webmanifest`.
 */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { HtmlTagDescriptor, IndexHtmlTransformContext, Plugin, ResolvedConfig } from 'vite'
import { site } from '../src/content/site.config.ts'
import { imageSlots } from '../src/content/images.ts'
import { buildJsonLd } from '../src/lib/jsonld.ts'

type Page = 'home' | 'menu' | 'notFound'
type Manifest = Record<string, { w: number; h: number; v: string; widths: number[]; color: string }>

const PRELOAD_FONTS = ['cormorant-garamond-latin-wght-normal.woff2', 'manrope-latin-wght-normal.woff2']

/** Viewports taller than 4:5 get the portrait cover plate. Kept in step with src/features/cover/Cover.tsx. */
export const COVER_PORTRAIT_MEDIA = '(max-aspect-ratio: 4/5)'

/**
 * Runs before first paint. Adds `js` (scripting is available), `is-return` (the visitor has already
 * seen the opening this session) and `is-ready` (display font and cover photograph are in, or 1.2s passed).
 */
const BOOT_SCRIPT = `(function(){var d=document.documentElement,c=d.classList;c.add('js');try{if(sessionStorage.getItem('nb-seen')){c.add('is-return')}else{sessionStorage.setItem('nb-seen','1')}}catch(e){}var done=false;function ready(){if(!done){done=true;c.add('is-ready')}}setTimeout(ready,1200);document.addEventListener('DOMContentLoaded',function(){var i=document.querySelector('[data-cover-image]');var p=i&&i.decode?i.decode().catch(function(){}):Promise.resolve();var f=document.fonts&&document.fonts.load?document.fonts.load('300 1em "Cormorant Garamond Variable"').catch(function(){}):Promise.resolve();Promise.all([p,f]).then(ready)})})();`

/**
 * The address that canonical and social-preview links point at. Vercel builds use the project's
 * production domain, which Vercel passes in without the https://; other builds use seo.siteUrl.
 */
function liveSiteUrl(): string {
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return vercelDomain ? `https://${vercelDomain}` : site.seo.siteUrl
}

function pageOf(ctx: IndexHtmlTransformContext): Page {
  const file = path.basename(ctx.filename)
  if (file === 'menu.html') return 'menu'
  if (file === '404.html') return 'notFound'
  return 'home'
}

function readManifest(root: string): Manifest {
  const file = path.join(root, 'src', 'generated', 'asset-manifest.json')
  if (!existsSync(file)) return {}
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as Manifest
  } catch {
    return {}
  }
}

function fontHref(name: string, ctx: IndexHtmlTransformContext, base: string): string | null {
  if (!ctx.bundle) return `${base}src/assets/fonts/${name}`
  const stem = name.replace(/\.woff2$/, '')
  for (const file of Object.keys(ctx.bundle)) {
    if (file.endsWith('.woff2') && path.basename(file).startsWith(stem)) return `${base}${file}`
  }
  return null
}

export function siteHead(): Plugin {
  let config: ResolvedConfig

  return {
    name: 'noir-site-head',

    configResolved(resolved) {
      config = resolved
    },

    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const page = pageOf(ctx)
        const base = config.base
        const { seo, brand } = site
        const manifest = readManifest(config.root)

        const title = page === 'menu' ? seo.titleMenu : page === 'notFound' ? `Page not found — ${brand.name}` : seo.titleHome
        const description = page === 'menu' ? seo.descriptionMenu : brand.description
        const pagePath = page === 'menu' ? '/menu' : '/'
        const siteUrl = liveSiteUrl()
        const canonical = `${siteUrl}${pagePath}`
        const socialImage = `${siteUrl}/${seo.socialImage}`

        const tags: HtmlTagDescriptor[] = [
          { tag: 'title', children: title, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'theme-color', content: seo.themeColor }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'color-scheme', content: 'dark light' }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'format-detection', content: 'telephone=no' }, injectTo: 'head' },
          { tag: 'link', attrs: { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }, injectTo: 'head' },
          { tag: 'link', attrs: { rel: 'icon', href: `${base}favicon-32.png`, sizes: '32x32', type: 'image/png' }, injectTo: 'head' },
          { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` }, injectTo: 'head' },
          { tag: 'link', attrs: { rel: 'manifest', href: `${base}site.webmanifest` }, injectTo: 'head' },
        ]

        if (!seo.indexable || page === 'notFound') {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }

        if (page !== 'notFound') {
          tags.push(
            { tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:type', content: 'website' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:site_name', content: brand.name }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:title', content: title }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:url', content: canonical }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:locale', content: seo.ogLocale }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:alt', content: `${brand.name}. ${brand.tagline}` }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
          )
        }

        for (const font of PRELOAD_FONTS) {
          const href = fontHref(font, ctx, base)
          if (href) {
            tags.push({
              tag: 'link',
              attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: '' },
              injectTo: 'head-prepend',
            })
          }
        }

        // The cover photograph is the largest paint on the home page; start fetching it with the HTML.
        if (page === 'home') {
          const preload = (id: string, media: string) => {
            const entry = manifest[id]
            if (!entry) return
            const [folder, name] = id.split('/')
            const srcset = entry.widths.map((w) => `${base}assets/${folder}/${name}.${entry.v}-${w}.avif ${w}w`).join(', ')
            tags.push({
              tag: 'link',
              attrs: { rel: 'preload', as: 'image', type: 'image/avif', imagesrcset: srcset, imagesizes: '100vw', media, fetchpriority: 'high' },
              injectTo: 'head-prepend',
            })
          }
          preload('hero/cover', `not all and ${COVER_PORTRAIT_MEDIA}`)
          preload('hero/cover-portrait', COVER_PORTRAIT_MEDIA)
        }

        if (page !== 'notFound') {
          tags.push({ tag: 'script', children: BOOT_SCRIPT, injectTo: 'head' })
        }

        if (seo.indexable && page === 'home') {
          tags.push({
            tag: 'script',
            attrs: { type: 'application/ld+json' },
            children: JSON.stringify(buildJsonLd({ ...site, seo: { ...seo, siteUrl } })).replace(/</g, '\\u003c'),
            injectTo: 'head',
          })
        }

        return { html, tags }
      },
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== `${config.base}site.webmanifest`) return next()
        res.setHeader('Content-Type', 'application/manifest+json')
        res.end(JSON.stringify(webManifest(config.base)))
      })
    },

    generateBundle() {
      if (config.build.ssr) return

      const photoFolders = [...new Set(imageSlots.map((slot) => slot.id.split('/')[0]!))].sort()
      const lines = [
        '# Generated from src/content/site.config.ts by build/site-head.ts. Do not edit by hand.',
        '/*',
        '  X-Content-Type-Options: nosniff',
        '  X-Frame-Options: SAMEORIGIN',
        '  Referrer-Policy: strict-origin-when-cross-origin',
        '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
        ...(site.seo.indexable ? [] : ['  X-Robots-Tag: noindex, nofollow']),
        '',
        '# Content-hashed bundles and photographs never change at the same address.',
        '/_app/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        ...photoFolders.flatMap((folder) => [`/assets/${folder}/*`, '  Cache-Control: public, max-age=31536000, immutable']),
        '',
        '# Brand marks and textures keep their file names, so they are revalidated daily.',
        '/assets/branding/*',
        '  Cache-Control: public, max-age=86400',
        '/assets/textures/*',
        '  Cache-Control: public, max-age=86400',
        '',
      ]
      this.emitFile({ type: 'asset', fileName: '_headers', source: lines.join('\n') })

      this.emitFile({ type: 'asset', fileName: 'site.webmanifest', source: JSON.stringify(webManifest(config.base), null, 2) })
    },
  }
}

function webManifest(base: string) {
  return {
    name: site.brand.name,
    short_name: site.brand.name,
    description: site.brand.description,
    start_url: base,
    display: 'browser',
    background_color: site.seo.themeColor,
    theme_color: site.seo.themeColor,
    icons: [
      { src: `${base}icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
  }
}
