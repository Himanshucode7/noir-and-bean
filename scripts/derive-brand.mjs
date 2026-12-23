#!/usr/bin/env node
/**
 * derive-brand.mjs — one-off derivations from the two original brand images.
 *
 *   npm run brand            write all derived files
 *   npm run brand -- --debug also write mask/zone diagnostics to ./.brand-debug
 *
 * Inputs (copies of the owner's originals; the originals themselves are never touched):
 *   assets-source/branding/logo-original.png   1254×1254 logo lockup on flat #120A09
 *   assets-source/hero/hero-original.png       1672×941 hero with lettering baked into the left half
 *
 * Outputs
 *   assets-source/hero/cover.png               text-free landscape cover plate
 *   assets-source/hero/cover-portrait.png      2:3 portrait cover plate (phones, tablet portrait)
 *   assets-source/preparation/the-cup.png      square crop of the cover cup (Craft, final frame)
 *   assets-source/lifestyle/house-book.png     crop of the embossed house book (Menu head)
 *   public/assets/branding/sprig.webp|png      keyed painted sprig (transparent)
 *   public/assets/branding/emblem-mask.png     sprig silhouette for tone-on-tone stamps (CSS mask)
 *   public/assets/branding/lockup.webp         keyed full lockup (404, social)
 *   public/assets/branding/social-card.jpg     1200×630 Open Graph image
 *   public/favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png
 *   public/assets/textures/grain.png           seamless film-grain tile
 *
 * Everything is deterministic (seeded noise), so re-running produces identical files.
 */
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(ROOT, 'assets-source')
const PUB = path.join(ROOT, 'public')
const DEBUG = process.argv.includes('--debug')
const DEBUG_DIR = path.join(ROOT, '.brand-debug')

const NOIR = [20, 17, 15]
const GOLD = '#C5A46D'

// ---------------------------------------------------------------- helpers

async function readRGB(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data: Float32Array.from(data), w: info.width, h: info.height }
}

function toSharp({ data, w, h }, channels = 3) {
  return sharp(Buffer.from(Uint8ClampedArray.from(data)), { raw: { width: w, height: h, channels } })
}

function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussianFactory(seed) {
  const rand = mulberry32(seed)
  return () => {
    const u = Math.max(rand(), 1e-9)
    const v = rand()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
}

const smoothstep = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

function dilate(mask, w, h, radius) {
  let out = mask
  for (let r = 0; r < radius; r++) {
    const next = new Uint8Array(out)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x
        if (out[i]) continue
        if ((x > 0 && out[i - 1]) || (x < w - 1 && out[i + 1]) || (y > 0 && out[i - w]) || (y < h - 1 && out[i + w])) {
          next[i] = 1
        }
      }
    }
    out = next
  }
  return out
}

/** Separable box blur on an interleaved RGB float image. */
function boxBlur({ data, w, h }, radius) {
  const tmp = new Float32Array(data.length)
  const out = new Float32Array(data.length)
  const n = radius * 2 + 1
  for (let y = 0; y < h; y++) {
    for (let c = 0; c < 3; c++) {
      let acc = 0
      for (let k = -radius; k <= radius; k++) acc += data[(y * w + Math.min(w - 1, Math.max(0, k))) * 3 + c]
      for (let x = 0; x < w; x++) {
        tmp[(y * w + x) * 3 + c] = acc / n
        const add = Math.min(w - 1, x + radius + 1)
        const sub = Math.max(0, x - radius)
        acc += data[(y * w + add) * 3 + c] - data[(y * w + sub) * 3 + c]
      }
    }
  }
  for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      let acc = 0
      for (let k = -radius; k <= radius; k++) acc += tmp[(Math.min(h - 1, Math.max(0, k)) * w + x) * 3 + c]
      for (let y = 0; y < h; y++) {
        out[(y * w + x) * 3 + c] = acc / n
        const add = Math.min(h - 1, y + radius + 1)
        const sub = Math.max(0, y - radius)
        acc += tmp[(add * w + x) * 3 + c] - tmp[(sub * w + x) * 3 + c]
      }
    }
  }
  return { data: out, w, h }
}

/**
 * Harmonic (Laplace) inpainting with a coarse-to-fine pyramid.
 * Masked pixels are replaced by the smoothest surface that meets the surrounding pixels.
 */
function inpaint(img, mask) {
  const levels = [{ data: img.data, w: img.w, h: img.h, mask }]
  for (;;) {
    const top = levels[levels.length - 1]
    if (top.w <= 24 || top.h <= 24) break
    const w = (top.w + 1) >> 1
    const h = (top.h + 1) >> 1
    const data = new Float32Array(w * h * 3)
    const m = new Uint8Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, n = 0
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            const sx = 2 * x + dx
            const sy = 2 * y + dy
            if (sx >= top.w || sy >= top.h) continue
            const si = sy * top.w + sx
            if (top.mask[si]) continue
            r += top.data[si * 3]
            g += top.data[si * 3 + 1]
            b += top.data[si * 3 + 2]
            n++
          }
        }
        const di = y * w + x
        if (n) {
          data[di * 3] = r / n
          data[di * 3 + 1] = g / n
          data[di * 3 + 2] = b / n
        } else m[di] = 1
      }
    }
    levels.push({ data, w, h, mask: m })
  }

  const relax = (L, iterations) => {
    const { data, w, h, mask: m } = L
    const idx = []
    for (let i = 0; i < w * h; i++) if (m[i]) idx.push(i)
    for (let it = 0; it < iterations; it++) {
      for (const i of idx) {
        const x = i % w
        const y = (i / w) | 0
        let r = 0, g = 0, b = 0, n = 0
        if (x > 0) { const j = (i - 1) * 3; r += data[j]; g += data[j + 1]; b += data[j + 2]; n++ }
        if (x < w - 1) { const j = (i + 1) * 3; r += data[j]; g += data[j + 1]; b += data[j + 2]; n++ }
        if (y > 0) { const j = (i - w) * 3; r += data[j]; g += data[j + 1]; b += data[j + 2]; n++ }
        if (y < h - 1) { const j = (i + w) * 3; r += data[j]; g += data[j + 1]; b += data[j + 2]; n++ }
        data[i * 3] = r / n
        data[i * 3 + 1] = g / n
        data[i * 3 + 2] = b / n
      }
    }
  }

  // Coarsest level: seed unknowns with the mean of the known pixels, then relax hard.
  const coarse = levels[levels.length - 1]
  let mr = 0, mg = 0, mb = 0, mn = 0
  for (let i = 0; i < coarse.w * coarse.h; i++) {
    if (coarse.mask[i]) continue
    mr += coarse.data[i * 3]; mg += coarse.data[i * 3 + 1]; mb += coarse.data[i * 3 + 2]; mn++
  }
  for (let i = 0; i < coarse.w * coarse.h; i++) {
    if (!coarse.mask[i]) continue
    coarse.data[i * 3] = mr / mn; coarse.data[i * 3 + 1] = mg / mn; coarse.data[i * 3 + 2] = mb / mn
  }
  relax(coarse, 600)

  for (let l = levels.length - 2; l >= 0; l--) {
    const fine = levels[l]
    const parent = levels[l + 1]
    for (let i = 0; i < fine.w * fine.h; i++) {
      if (!fine.mask[i]) continue
      const fx = (i % fine.w) / 2 - 0.25
      const fy = ((i / fine.w) | 0) / 2 - 0.25
      const x0 = Math.max(0, Math.min(parent.w - 1, Math.floor(fx)))
      const y0 = Math.max(0, Math.min(parent.h - 1, Math.floor(fy)))
      const x1 = Math.min(parent.w - 1, x0 + 1)
      const y1 = Math.min(parent.h - 1, y0 + 1)
      const tx = Math.min(1, Math.max(0, fx - x0))
      const ty = Math.min(1, Math.max(0, fy - y0))
      for (let c = 0; c < 3; c++) {
        const a = parent.data[(y0 * parent.w + x0) * 3 + c]
        const b = parent.data[(y0 * parent.w + x1) * 3 + c]
        const d = parent.data[(y1 * parent.w + x0) * 3 + c]
        const e = parent.data[(y1 * parent.w + x1) * 3 + c]
        fine.data[i * 3 + c] = (a * (1 - tx) + b * tx) * (1 - ty) + (d * (1 - tx) + e * tx) * ty
      }
    }
    relax(fine, l === 0 ? 220 : 120)
  }
}

// ------------------------------------------------------- 1. text-free cover

function addMatchedGrain(img, original, mask, seed) {
  const { w, h } = img
  // Measure the photograph's own grain on wall pixels near (but outside) the lettering.
  const ring = dilate(mask, w, h, 10)
  const blurred = boxBlur(original, 1)
  const sum = [0, 0, 0]
  const sq = [0, 0, 0]
  let n = 0
  for (let i = 0; i < w * h; i++) {
    if (!ring[i] || mask[i]) continue
    for (let c = 0; c < 3; c++) {
      const d = original.data[i * 3 + c] - blurred.data[i * 3 + c]
      sum[c] += d
      sq[c] += d * d
    }
    n++
  }
  const sigma = sq.map((s, c) => Math.sqrt(Math.max(0, s / n - (sum[c] / n) ** 2)) / 0.94)
  const gauss = gaussianFactory(seed)
  for (let i = 0; i < w * h; i++) {
    if (!mask[i]) continue
    const luma = gauss()
    for (let c = 0; c < 3; c++) {
      const chroma = gauss() * 0.35
      img.data[i * 3 + c] += (luma * 0.85 + chroma) * sigma[c]
    }
  }
  return sigma
}

/**
 * Rows of lettering that cross the panel moulding and the velvet banquette (x ≥ 640).
 * There the background is made of vertical structure, so each column is rebuilt by
 * interpolating between clean rows above and below the band, which keeps the lines straight.
 */
const STRUCTURED_BANDS = [
  { x0: 640, x1: 764, y0: 368, y1: 444 }, // "SLOW MORNINGS." tail
  { x0: 640, x1: 942, y0: 450, y1: 524 }, // "EXCEPTIONAL COFFEE." tail
  { x0: 640, x1: 688, y0: 544, y1: 604 }, // "A little better." tail
]

/** Plain wall: filled as whole blocks from their outer border (no per-letter seams). */
const WALL_BLOCKS = [
  { x0: 268, y0: 50, x1: 496, y1: 204 }, // emblem
  { x0: 128, y0: 192, x1: 636, y1: 312 }, // wordmark + tagline + rules
  { x0: 70, y0: 360, x1: 652, y1: 608 }, // headline, both lines, and the italic line
  { x0: 74, y0: 618, x1: 260, y1: 656 }, // short gold rule
]

function verticalFill(img, band, filled) {
  const { w } = img
  const anchorRows = 3
  for (let x = band.x0; x <= band.x1; x++) {
    const top = [0, 0, 0]
    const bottom = [0, 0, 0]
    for (let k = 1; k <= anchorRows; k++) {
      for (let c = 0; c < 3; c++) {
        top[c] += img.data[((band.y0 - k) * w + x) * 3 + c] / anchorRows
        bottom[c] += img.data[((band.y1 + k) * w + x) * 3 + c] / anchorRows
      }
    }
    const span = band.y1 - band.y0 + 2
    for (let y = band.y0; y <= band.y1; y++) {
      const t = (y - band.y0 + 1) / span
      const i = y * w + x
      for (let c = 0; c < 3; c++) img.data[i * 3 + c] = top[c] * (1 - t) + bottom[c] * t
      filled[i] = 1
    }
  }
}

async function makeCover() {
  const original = await readRGB(path.join(SRC, 'hero', 'hero-original.png'))
  const img = { data: Float32Array.from(original.data), w: original.w, h: original.h }
  const filled = new Uint8Array(img.w * img.h)

  // 1. Structured background first, so the wall blocks meet clean pixels at their right edge.
  for (const band of STRUCTURED_BANDS) verticalFill(img, band, filled)

  // 2. Wall blocks: one harmonic fill over the union of the blocks.
  const mask = new Uint8Array(img.w * img.h)
  for (const b of WALL_BLOCKS) {
    for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) mask[y * img.w + x] = 1
  }
  inpaint(img, mask)
  for (let i = 0; i < mask.length; i++) if (mask[i]) filled[i] = 1

  // 3. Matched grain so the rebuilt wall has the same tooth as the photograph.
  const sigma = addMatchedGrain(img, original, filled, 1672941)

  await toSharp(img).png({ compressionLevel: 9 }).toFile(path.join(SRC, 'hero', 'cover.png'))

  if (DEBUG) {
    await mkdir(DEBUG_DIR, { recursive: true })
    const vis = Float32Array.from(original.data)
    for (let i = 0; i < img.w * img.h; i++) {
      if (filled[i]) { vis[i * 3] = vis[i * 3] * 0.4 + 150; vis[i * 3 + 1] *= 0.4; vis[i * 3 + 2] = vis[i * 3 + 2] * 0.4 + 90 }
    }
    await toSharp({ data: vis, w: img.w, h: img.h }).png().toFile(path.join(DEBUG_DIR, 'cover-mask.png'))
    console.log(`  cover: ${filled.reduce((a, v) => a + v, 0)} px rebuilt, grain σ ≈ ${sigma.map((s) => s.toFixed(2)).join(' / ')}`)
  }
  return img
}

// --------------------------------------------- 2. portrait cover (phones)

/**
 * The phone composition keeps the cup and the light, and gives the headline a quiet
 * band of wall above it: the crop below the painting is extended upward into noir.
 */
async function makePortrait(cover) {
  const crop = { x0: 780, x1: 1460, y0: 256 } // 680 px wide, down to the bottom edge
  const cw = crop.x1 - crop.x0
  const ch = cover.h - crop.y0
  const outH = Math.round((cw * 3) / 2) // 2:3
  const ext = outH - ch
  const out = new Float32Array(cw * outH * 3)

  // Column-wise colour of the top of the crop, softened, as the seed for the extension.
  const seedRows = 36
  const seed = new Float32Array(cw * 3)
  for (let x = 0; x < cw; x++) {
    for (let c = 0; c < 3; c++) {
      let s = 0
      for (let y = 0; y < seedRows; y++) s += cover.data[((crop.y0 + y) * cover.w + crop.x0 + x) * 3 + c]
      seed[x * 3 + c] = s / seedRows
    }
  }
  const seedImg = boxBlur({ data: Float32Array.from({ length: cw * 3 }, (_, i) => seed[i]), w: cw, h: 1 }, 60)

  const gauss = gaussianFactory(2048)
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < cw; x++) {
      const o = (y * cw + x) * 3
      if (y >= ext) {
        const s = ((crop.y0 + y - ext) * cover.w + crop.x0 + x) * 3
        const blend = smoothstep(0, 150, y - ext) // feather the seam into the extension
        for (let c = 0; c < 3; c++) {
          const wallTone = NOIR[c] * 0.55 + seedImg.data[x * 3 + c] * 0.45
          out[o + c] = wallTone * (1 - blend) + cover.data[s + c] * blend
        }
      } else {
        const t = smoothstep(0, ext, y) // 0 at the top (pure noir) → 1 at the seam
        const grain = gauss() * 1.6
        for (let c = 0; c < 3; c++) {
          const wallTone = NOIR[c] * 0.55 + seedImg.data[x * 3 + c] * 0.45
          out[o + c] = NOIR[c] * (1 - t) + wallTone * t + grain
        }
      }
    }
  }

  await toSharp({ data: out, w: cw, h: outH })
    .resize({ width: 1020, kernel: 'lanczos3' })
    .sharpen({ sigma: 0.6, m1: 0.4, m2: 0.8 })
    .png({ compressionLevel: 9 })
    .toFile(path.join(SRC, 'hero', 'cover-portrait.png'))
}

// ------------------------------------------------------------- 3. crops

async function makeCrops() {
  // Cut from the cleaned cover so no baked lettering can leak into a crop.
  const cover = path.join(SRC, 'hero', 'cover.png')
  await sharp(cover).extract({ left: 873, top: 405, width: 520, height: 520 }).png().toFile(path.join(SRC, 'preparation', 'the-cup.png'))
  await sharp(cover).extract({ left: 1272, top: 690, width: 400, height: 251 }).png().toFile(path.join(SRC, 'lifestyle', 'house-book.png'))
}

/** Keeps only the largest connected shape of an RGBA image (drops stray fragments). */
function keepLargestShape(img) {
  const { w, h, data } = img
  const solid = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) solid[i] = data[i * 4 + 3] > 20 ? 1 : 0
  const label = new Int32Array(w * h).fill(-1)
  let best = -1
  let bestSize = 0
  let next = 0
  const stack = []
  for (let start = 0; start < w * h; start++) {
    if (!solid[start] || label[start] !== -1) continue
    let size = 0
    stack.push(start)
    label[start] = next
    while (stack.length) {
      const i = stack.pop()
      size++
      const x = i % w
      const y = (i / w) | 0
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1], [x - 1, y - 1], [x + 1, y + 1], [x - 1, y + 1], [x + 1, y - 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
        const j = ny * w + nx
        if (solid[j] && label[j] === -1) {
          label[j] = next
          stack.push(j)
        }
      }
    }
    if (size > bestSize) {
      bestSize = size
      best = next
    }
    next++
  }
  // Keep the winning shape plus a soft 3 px margin so anti-aliased edges survive.
  let keep = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) keep[i] = label[i] === best ? 1 : 0
  keep = dilate(keep, w, h, 3)
  for (let i = 0; i < w * h; i++) if (!keep[i]) data[i * 4 + 3] = 0
  return img
}

// -------------------------------------------------- 4. keyed logo parts

/**
 * Finds the gold arch of the logo (a semicircle on two legs) so it can be erased from
 * the sprig crop. Returns its centre and radius, fitted from the gold pixels above the legs.
 */
function findArch(logo) {
  const isGold = (i) => {
    const r = logo.data[i * 3], g = logo.data[i * 3 + 1], b = logo.data[i * 3 + 2]
    return r > 140 && g > 100 && b < 120 && r - b > 60 && g - b > 30
  }
  // Topmost gold pixel in the emblem column range = crown of the arch.
  let crown = null
  for (let y = 280; y < 400 && !crown; y++) {
    for (let x = 520; x < 720; x++) if (isGold(y * logo.w + x)) { crown = { x, y }; break }
  }
  // Leg positions on a row below the crown: leftmost and rightmost gold pixels.
  const row = crown.y + 230
  let left = null, right = null
  for (let x = 380; x < 880; x++) {
    if (!isGold(row * logo.w + x)) continue
    if (left === null) left = x
    right = x
  }
  const cx = (left + right) / 2
  const r = (right - left) / 2
  return { cx, cy: crown.y + r, r }
}

/** Colour-to-alpha against the flat logo background, with un-mixing of the edge pixels. */
async function keyFromLogo(region, { eraseArch = false } = {}) {
  const logo = await readRGB(path.join(SRC, 'branding', 'logo-original.png'))
  const arch = eraseArch ? findArch(logo) : null
  // Background = median of the four corners.
  const corners = [
    [8, 8], [logo.w - 9, 8], [8, logo.h - 9], [logo.w - 9, logo.h - 9],
  ].map(([x, y]) => [0, 1, 2].map((c) => logo.data[(y * logo.w + x) * 3 + c]))
  const bg = [0, 1, 2].map((c) => corners.map((p) => p[c]).sort((a, b) => a - b)[1])

  const { x0, y0, x1, y1 } = region
  const w = x1 - x0
  const h = y1 - y0
  const rgba = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = ((y0 + y) * logo.w + x0 + x) * 3
      const p = [logo.data[s], logo.data[s + 1], logo.data[s + 2]]
      const dist = Math.hypot(p[0] - bg[0], p[1] - bg[1], p[2] - bg[2])
      let a = smoothstep(9, 70, dist)
      if (arch) {
        const d = Math.hypot(x0 + x - arch.cx, y0 + y - arch.cy)
        if (Math.abs(d - arch.r) < 9 || (y0 + y > arch.cy && Math.abs(Math.abs(x0 + x - arch.cx) - arch.r) < 9)) a = 0
      }
      const o = (y * w + x) * 4
      for (let c = 0; c < 3; c++) {
        // Un-premultiply against the background so edges keep their true colour.
        rgba[o + c] = a > 0.02 ? Math.min(255, Math.max(0, (p[c] - (1 - a) * bg[c]) / a)) : 0
      }
      rgba[o + 3] = a * 255
    }
  }
  return { data: rgba, w, h }
}

async function makeBrandParts() {
  const dir = path.join(PUB, 'assets', 'branding')
  await mkdir(dir, { recursive: true })

  // Painted sprig only (inside the arch): leaves, stem and berries.
  const sprig = keepLargestShape(await keyFromLogo({ x0: 462, y0: 340, x1: 792, y1: 580 }, { eraseArch: true }))
  if (DEBUG) {
    const logo = await readRGB(path.join(SRC, 'branding', 'logo-original.png'))
    console.log('  arch fit:', findArch(logo))
  }
  const sprigImg = toSharp(sprig, 4).trim({ threshold: 1 })
  const sprigBuf = await sprigImg.png().toBuffer()
  await sharp(sprigBuf).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(dir, 'sprig.webp'))
  await sharp(sprigBuf).png({ compressionLevel: 9 }).toFile(path.join(dir, 'sprig.png'))

  // Silhouette for tone-on-tone blind stamps (used as a CSS mask, coloured by CSS).
  const meta = await sharp(sprigBuf).metadata()
  const alpha = await sharp(sprigBuf).extractChannel(3).toBuffer()
  await sharp({ create: { width: meta.width, height: meta.height, channels: 3, background: '#ffffff' } })
    .joinChannel(alpha)
    .png({ compressionLevel: 9 })
    .toFile(path.join(dir, 'emblem-mask.png'))

  // Full lockup, keyed, for the 404 page and as a reference.
  const lockup = await keyFromLogo({ x0: 80, y0: 296, x1: 1178, y1: 826 })
  await toSharp(lockup, 4).trim({ threshold: 1 }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(dir, 'lockup.webp'))

  // Social card: the original hero already carries the lockup and headline, so it is
  // the honest share image. 1672×941 → 1200×630 (cover crop keeps all lettering).
  await sharp(path.join(SRC, 'hero', 'hero-original.png'))
    .resize({ width: 1200, height: 630, fit: 'cover', position: 'centre' })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(dir, 'social-card.jpg'))
}

// --------------------------------------------------------- 5. favicons

// Drawn to echo the logo: a fine gold arch over a three-leaf coffee sprig with cherries.
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#14110F"/>
  <path d="M14 56V30.5a18 18 0 0 1 36 0V56" fill="none" stroke="${GOLD}" stroke-width="2.4"/>
  <path d="M26 53.5c2.2-4.6 4.6-8.3 7.6-11.2 2.4-2.3 5.1-4.2 8.2-5.7" fill="none" stroke="#B08F57" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M30.6 46.2c-4.2.9-8.4-.2-11.6-3.4 4.3-1.4 8.6-.6 11.6 3.4Z" fill="#7F8A66"/>
  <path d="M19 42.8c4.1.3 7.9 1.4 11.6 3.4" fill="none" stroke="#5E6749" stroke-width=".6"/>
  <path d="M34.6 40.8c-.9-4.6.4-9 3.9-12.6 1.3 4.6-.2 9-3.9 12.6Z" fill="#8E9A72"/>
  <path d="M38.5 28.2c-1.1 4.2-2.4 8.3-3.9 12.6" fill="none" stroke="#5E6749" stroke-width=".6"/>
  <path d="M38.2 38.9c3.6-2.4 7.9-2.9 12-1.4-3.4 2.9-7.9 3.4-12 1.4Z" fill="#7F8A66"/>
  <path d="M50.2 37.5c-4.1.2-8.1.6-12 1.4" fill="none" stroke="#5E6749" stroke-width=".6"/>
  <circle cx="33" cy="45.2" r="1.9" fill="#93432F"/>
  <circle cx="36.4" cy="44.4" r="1.8" fill="#A0503A"/>
  <circle cx="34.6" cy="47.9" r="1.7" fill="#86402F"/>
  <circle cx="32.6" cy="44.6" r=".5" fill="#D9A27F" opacity=".7"/>
  <circle cx="36" cy="43.8" r=".5" fill="#D9A27F" opacity=".7"/>
</svg>
`

async function makeIcons() {
  await writeFile(path.join(PUB, 'favicon.svg'), FAVICON_SVG)
  const svg = Buffer.from(FAVICON_SVG)
  await sharp(svg, { density: 384 }).resize(32, 32).png().toFile(path.join(PUB, 'favicon-32.png'))
  await sharp(svg, { density: 384 }).resize(180, 180).png().toFile(path.join(PUB, 'apple-touch-icon.png'))
  await sharp(svg, { density: 384 }).resize(192, 192).png().toFile(path.join(PUB, 'icon-192.png'))
  await sharp(svg, { density: 768 }).resize(512, 512).png().toFile(path.join(PUB, 'icon-512.png'))
}

// ------------------------------------------------------------- 6. grain

async function makeGrain() {
  const size = 192
  const gauss = gaussianFactory(42)
  const px = new Float32Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const n = gauss()
    const v = n > 0 ? 255 : 0
    px[i * 4] = v
    px[i * 4 + 1] = v
    px[i * 4 + 2] = v
    px[i * 4 + 3] = Math.min(255, Math.abs(n) * 15)
  }
  const dir = path.join(PUB, 'assets', 'textures')
  await mkdir(dir, { recursive: true })
  await toSharp({ data: px, w: size, h: size }, 4).png({ compressionLevel: 9 }).toFile(path.join(dir, 'grain.png'))
}

// -------------------------------------------------------------------- run

const started = performance.now()
console.log('Deriving brand assets…')
const cover = await makeCover()
console.log('  ✓ hero/cover.png (lettering removed)')
await makePortrait(cover)
console.log('  ✓ hero/cover-portrait.png')
await makeCrops()
console.log('  ✓ preparation/the-cup.png, lifestyle/house-book.png')
await makeBrandParts()
console.log('  ✓ branding: sprig, emblem mask, lockup, social card')
await makeIcons()
console.log('  ✓ favicons')
await makeGrain()
console.log('  ✓ textures/grain.png')
console.log(`Done in ${((performance.now() - started) / 1000).toFixed(1)}s`)
