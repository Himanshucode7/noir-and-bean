import type { CSSProperties, ReactNode } from 'react'
import type { Ratio, SlotId } from '@/content/images'
import { photograph, RATIO_CSS, RATIO_MASTER, slot as slotOf } from '@/lib/assets'
import { cx, useProofMode } from '@/lib/client'

interface PlateProps {
  /** Which photograph, by its slot id in src/content/images.ts. */
  slot: SlotId
  /** The `sizes` attribute: how wide the plate is drawn at each breakpoint. */
  sizes: string
  /** Italic line set beneath the plate. */
  caption?: ReactNode
  /** Override the shape the slot reserves. */
  ratio?: Ratio
  /** Load eagerly at high priority (only for a plate in the first screen). */
  priority?: boolean
  /** Fade and settle the photograph in as it scrolls into view. */
  develop?: boolean
  /** A line drawing shown on the mount while the photograph is missing. */
  drawing?: ReactNode
  /** Makes the plate a button, for the lightbox. Ignored while the photograph is missing. */
  onOpen?: () => void
  className?: string
  style?: CSSProperties
}

/**
 * A mounted, captioned photograph. While its file is missing it renders as an unprinted plate:
 * the mount, crop marks and the blind-stamped sprig (or a line drawing), with the caption intact.
 */
export function Plate({ slot, sizes, caption, ratio, priority, develop = true, drawing, onOpen, className, style }: PlateProps) {
  const info = slotOf(slot)
  const photo = photograph(slot)
  const proof = useProofMode()
  const shape = ratio ?? info.ratio

  const vars = {
    '--ratio': RATIO_CSS[shape],
    ...(info.focus ? { '--focus': info.focus } : {}),
    ...style,
  } as CSSProperties

  const mount = photo ? (
    <span className="plate__mount" style={{ backgroundColor: photo.color }} data-reveal={develop && !priority ? 'develop' : undefined}>
      <picture>
        <source type="image/avif" srcSet={photo.avif} sizes={sizes} />
        <source type="image/webp" srcSet={photo.webp} sizes={sizes} />
        <img
          src={photo.src}
          width={photo.width}
          height={photo.height}
          alt={info.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
        />
      </picture>
    </span>
  ) : (
    <span className="plate__mount" aria-hidden="true">
      {drawing ? <span className="plate__drawing">{drawing}</span> : <span className="plate__stamp" />}
      {proof ? (
        <span className="plate__proof">
          assets-source/{slot}.png
          <br />
          {shape}, {RATIO_MASTER[shape]}
        </span>
      ) : null}
    </span>
  )

  return (
    <figure className={cx('plate', !photo && 'plate--empty', className)} style={vars} data-slot={slot}>
      {photo && onOpen ? (
        <button type="button" className="plate__button" onClick={onOpen} aria-label={`View larger: ${info.alt}`}>
          {mount}
        </button>
      ) : (
        mount
      )}
      {caption ? <figcaption className="plate__caption t-caption">{caption}</figcaption> : null}
    </figure>
  )
}
