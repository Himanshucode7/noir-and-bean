/**
 * Looks a photograph slot up in the manifest written by `npm run assets`
 * and returns everything a <picture> needs, or null while the slot is empty.
 */
import manifest from '../generated/asset-manifest.json'
import { slotById, type Ratio, type SlotId } from '../content/images'

interface ManifestEntry {
  w: number
  h: number
  v: string
  widths: number[]
  color: string
}

export interface Photograph {
  avif: string
  webp: string
  /** A mid-sized WebP for the plain src attribute. */
  src: string
  /** The largest file, used by the lightbox. */
  full: string
  width: number
  height: number
  /** Average colour, painted on the mount while the image loads. */
  color: string
}

const entries = manifest as Record<string, ManifestEntry>
const BASE = import.meta.env.BASE_URL

export function photograph(id: SlotId): Photograph | null {
  const entry = entries[id]
  if (!entry) return null
  const [folder, name] = id.split('/')
  const url = (width: number, ext: 'avif' | 'webp') => `${BASE}assets/${folder}/${name}.${entry.v}-${width}.${ext}`
  const srcset = (ext: 'avif' | 'webp') => entry.widths.map((w) => `${url(w, ext)} ${w}w`).join(', ')
  const middle = entry.widths.find((w) => w >= 800) ?? entry.widths[entry.widths.length - 1]!
  const largest = entry.widths[entry.widths.length - 1]!
  return {
    avif: srcset('avif'),
    webp: srcset('webp'),
    src: url(middle, 'webp'),
    full: url(largest, 'webp'),
    width: entry.w,
    height: entry.h,
    color: entry.color,
  }
}

export const hasPhotograph = (id: SlotId) => Boolean(entries[id])

export const RATIO_CSS: Record<Ratio, string> = {
  '16:9': '16 / 9',
  '3:2': '3 / 2',
  '2:3': '2 / 3',
  '1:1': '1 / 1',
}

/** Width divided by height. */
export const RATIO_VALUE: Record<Ratio, number> = {
  '16:9': 16 / 9,
  '3:2': 3 / 2,
  '2:3': 2 / 3,
  '1:1': 1,
}

/** Master sizes asked for in ASSET_REQUIREMENTS.md, shown on empty mounts in ?proof mode. */
export const RATIO_MASTER: Record<Ratio, string> = {
  '16:9': '2400 × 1350 or larger',
  '3:2': '2400 × 1600 or larger',
  '2:3': '1600 × 2400 or larger',
  '1:1': '2000 × 2000 or larger',
}

export const slot = (id: SlotId) => slotById[id]
