#!/usr/bin/env node
/**
 * assets.mjs — turns master photographs into responsive web images.
 *
 *   npm run assets             process new or changed masters, print a slot report
 *   npm run assets -- --force  re-encode everything
 *   npm run assets -- --quiet  only print when something changed (used by dev/build)
 *
 * Reads   assets-source/<folder>/<name>.(png|jpg|jpeg|webp)
 * Writes  public/assets/<folder>/<name>.<version>-<width>.(avif|webp)
 *         src/generated/asset-manifest.json   (dimensions, widths, average colour)
 *
 * <version> is a hash of the master file, so a replaced photograph always gets a new
 * URL and browsers can cache images forever. Stale encodings are removed automatically.
 * Files whose name ends in "-original" are kept as masters only and never published.
 */
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { imageSlots } from '../src/content/images.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = path.join(ROOT, 'assets-source')
const OUT = path.join(ROOT, 'public', 'assets')
const MANIFEST = path.join(ROOT, 'src', 'generated', 'asset-manifest.json')

const FORCE = process.argv.includes('--force')
const QUIET = process.argv.includes('--quiet')
const MASTER_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp'])
const CANDIDATE_WIDTHS = [480, 800, 1200, 1600, 2048]
const RATIOS = { '16:9': 16 / 9, '3:2': 3 / 2, '2:3': 2 / 3, '1:1': 1 }

const log = (...args) => {
  if (!QUIET) console.log(...args)
}

function widthsFor(sourceWidth) {
  const widths = CANDIDATE_WIDTHS.filter((w) => w < sourceWidth * 0.92)
  widths.push(sourceWidth)
  return widths
}

async function listMasters() {
  const masters = []
  if (!existsSync(SOURCE)) return masters
  for (const folder of await readdir(SOURCE, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue
    for (const file of await readdir(path.join(SOURCE, folder.name), { withFileTypes: true })) {
      if (!file.isFile()) continue
      const ext = path.extname(file.name).toLowerCase()
      const name = path.basename(file.name, path.extname(file.name))
      if (!MASTER_EXT.has(ext) || name.endsWith('-original')) continue
      masters.push({ id: `${folder.name}/${name}`, folder: folder.name, name, file: path.join(SOURCE, folder.name, file.name) })
    }
  }
  return masters
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, 'utf8'))
  } catch {
    return {}
  }
}

function hex(n) {
  return Math.round(n).toString(16).padStart(2, '0')
}

async function encode(master, version) {
  const image = sharp(master.file, { failOn: 'none' }).rotate()
  const meta = await image.metadata()
  const width = meta.autoOrient?.width ?? meta.width
  const height = meta.autoOrient?.height ?? meta.height
  const widths = widthsFor(width)
  const dir = path.join(OUT, master.folder)
  await mkdir(dir, { recursive: true })

  for (const w of widths) {
    const base = path.join(dir, `${master.name}.${version}-${w}`)
    const resized = sharp(master.file, { failOn: 'none' }).rotate().resize({ width: w, kernel: 'lanczos3', withoutEnlargement: true }).toColourspace('srgb')
    await resized.clone().avif({ quality: 58, effort: 4, chromaSubsampling: '4:4:4' }).toFile(`${base}.avif`)
    await resized.clone().webp({ quality: 80, effort: 5, smartSubsample: true }).toFile(`${base}.webp`)
  }

  const { channels } = await sharp(master.file).resize(32, 32, { fit: 'fill' }).stats()
  const color = `#${hex(channels[0].mean)}${hex(channels[1].mean)}${hex(channels[2].mean)}`
  return { w: width, h: height, v: version, widths, color }
}

async function removeStale(folder, name, keepVersion) {
  const dir = path.join(OUT, folder)
  if (!existsSync(dir)) return
  for (const file of await readdir(dir)) {
    const match = file.match(/^(.+)\.([0-9a-f]{8})-\d+\.(avif|webp)$/)
    if (!match || match[1] !== name) continue
    if (match[2] !== keepVersion) await rm(path.join(dir, file))
  }
}

async function run() {
  const started = performance.now()
  const previous = await readManifest()
  const masters = await listMasters()
  const next = {}
  let encoded = 0

  for (const master of masters) {
    const bytes = await readFile(master.file)
    const version = createHash('sha1').update(bytes).digest('hex').slice(0, 8)
    const prior = previous[master.id]
    const outputsExist =
      prior &&
      prior.v === version &&
      prior.widths.every((w) =>
        ['avif', 'webp'].every((ext) => existsSync(path.join(OUT, master.folder, `${master.name}.${version}-${w}.${ext}`))),
      )
    if (outputsExist && !FORCE) {
      next[master.id] = prior
    } else {
      if (QUIET) console.log(`assets: encoding ${master.id}`)
      else log(`  encoding ${master.id}`)
      next[master.id] = await encode(master, version)
      encoded++
    }
    await removeStale(master.folder, master.name, version)
  }

  // Encodings whose master was deleted.
  for (const id of Object.keys(previous)) {
    if (next[id]) continue
    const [folder, name] = id.split('/')
    await removeStale(folder, name, '--------')
  }

  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)))
  const serialised = `${JSON.stringify(sorted, null, 2)}\n`
  let current = ''
  try {
    current = await readFile(MANIFEST, 'utf8')
  } catch {
    /* first run */
  }
  if (serialised !== current) {
    await mkdir(path.dirname(MANIFEST), { recursive: true })
    await writeFile(MANIFEST, serialised)
  }

  // ---- report
  const known = new Map(imageSlots.map((s) => [s.id, s]))
  const missing = imageSlots.filter((s) => !next[s.id])
  const required = missing.filter((s) => !s.optional)
  const optional = missing.filter((s) => s.optional)
  const unknown = Object.keys(next).filter((id) => !known.has(id))
  const offShape = Object.entries(next).flatMap(([id, e]) => {
    const slot = known.get(id)
    if (!slot) return []
    const want = RATIOS[slot.ratio]
    const got = e.w / e.h
    return Math.abs(got - want) / want > 0.04 ? [`${id} is ${e.w}×${e.h}; the slot is ${slot.ratio} (it will be cropped to fit)`] : []
  })

  if (!QUIET) {
    const filled = imageSlots.length - missing.length
    console.log(`\nPhotographs: ${filled} of ${imageSlots.length} slots filled (${encoded} encoded this run)`)
    if (required.length) {
      console.log(`\nStill needed (${required.length}) — see ASSET_REQUIREMENTS.md:`)
      for (const s of required) console.log(`  assets-source/${s.id}.png   ${s.ratio}`)
    }
    if (optional.length) console.log(`\nOptional, not yet supplied (${optional.length}): ${optional.map((s) => s.id).join(', ')}`)
    if (offShape.length) {
      console.log('\nShape notes:')
      for (const line of offShape) console.log(`  ${line}`)
    }
    if (unknown.length) console.log(`\nNot in src/content/images.ts (published, but nothing uses them yet): ${unknown.join(', ')}`)
    console.log(`\nDone in ${((performance.now() - started) / 1000).toFixed(1)}s`)
  } else if (encoded) {
    console.log(`assets: ${encoded} photograph(s) encoded`)
  }
}

await stat(SOURCE).catch(() => mkdir(SOURCE, { recursive: true }))
await run()
