import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { Dialog } from '@/components/Dialog'
import type { SlotId } from '@/content/images'
import { photograph, slot as slotOf } from '@/lib/assets'

export interface LightboxImage {
  slot: SlotId
  caption: string
}

interface LightboxProps {
  images: readonly LightboxImage[]
  /** Index of the open photograph, or null when closed. */
  index: number | null
  onChange: (index: number) => void
  onClose: () => void
  label: string
}

const SWIPE = 48

/**
 * Photographs at full size in a native dialog. Arrow keys and swipes move between them,
 * Escape closes, and focus returns to the plate that opened it.
 */
export function Lightbox({ images, index, onChange, onClose, label }: LightboxProps) {
  const start = useRef<{ x: number; y: number } | null>(null)
  const open = index !== null && images[index] !== undefined
  const current = open ? images[index]! : null
  const photo = current ? photograph(current.slot) : null
  const many = images.length > 1

  const step = (delta: number) => {
    if (index === null || !many) return
    onChange((index + delta + images.length) % images.length)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1)
    if (event.key === 'ArrowLeft') step(-1)
  }

  const onPointerDown = (event: PointerEvent) => {
    start.current = { x: event.clientX, y: event.clientY }
  }

  const onPointerUp = (event: PointerEvent) => {
    const from = start.current
    start.current = null
    if (!from) return
    const dx = event.clientX - from.x
    const dy = event.clientY - from.y
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1)
  }

  return (
    <Dialog open={open} onClose={onClose} label={label} className="lightbox">
      {current && photo ? (
        // eslint-disable-next-line jsx-a11y-x/no-static-element-interactions -- arrow keys are an extra; the buttons below do the same
        <div className="lightbox__inner" data-tone="noir" onKeyDown={onKeyDown}>
          <figure className="lightbox__figure" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (start.current = null)}>
            <picture key={current.slot}>
              <source type="image/avif" srcSet={photo.avif} sizes="100vw" />
              <source type="image/webp" srcSet={photo.webp} sizes="100vw" />
              <img src={photo.full} width={photo.width} height={photo.height} alt={slotOf(current.slot).alt} draggable={false} />
            </picture>
          </figure>

          <div className="lightbox__bar sheet">
            <p className="t-caption" aria-live="polite">
              {current.caption}
            </p>
            {many ? (
              <p className="lightbox__count t-price">
                {index! + 1} <span aria-hidden="true">/</span>
                <span className="visually-hidden"> of </span> {images.length}
              </p>
            ) : null}
            <div className="lightbox__controls">
              {many ? (
                <>
                  <button type="button" onClick={() => step(-1)} aria-label="Previous photograph">
                    <ArrowLeft size={20} strokeWidth={1.25} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => step(1)} aria-label="Next photograph">
                    <ArrowRight size={20} strokeWidth={1.25} aria-hidden="true" />
                  </button>
                </>
              ) : null}
              {/* eslint-disable-next-line jsx-a11y-x/no-autofocus -- a dialog should open with focus on its close control */}
              <button type="button" onClick={onClose} aria-label="Close" autoFocus>
                <X size={20} strokeWidth={1.25} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </Dialog>
  )
}
