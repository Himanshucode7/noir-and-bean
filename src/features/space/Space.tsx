import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Plate } from '@/components/Plate'
import { space } from '@/content/sections'
import { hasPhotograph, RATIO_VALUE, slot as slotOf } from '@/lib/assets'
import { Lightbox } from './Lightbox'

/**
 * The room as an enfilade: photographs at one height and their natural widths, in a row that
 * scrolls sideways (drag, trackpad, arrow buttons or keyboard). On phones the row becomes a
 * stack. Every photograph opens full-screen.
 */
export function Space() {
  const rail = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  const [open, setOpen] = useState<number | null>(null)

  // Optional rooms (the terrace) appear only once their photograph exists.
  const rooms = space.rooms.filter((room) => !slotOf(room.slot).optional || hasPhotograph(room.slot))
  const viewable = rooms.filter((room) => hasPhotograph(room.slot))

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth
      setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 })
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const page = (direction: 1 | -1) => {
    const el = rail.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direction * el.clientWidth * 0.72, behavior: reduce ? 'auto' : 'smooth' })
  }

  // Drag to scroll with a mouse. Touch and trackpads already scroll the row natively.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !rail.current) return
    drag.current = { x: event.clientX, left: rail.current.scrollLeft, moved: false }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || !rail.current) return
    const dx = event.clientX - state.x
    if (Math.abs(dx) > 6) state.moved = true
    if (state.moved) rail.current.scrollLeft = state.left - dx
  }

  const endDrag = () => {
    // Cleared a moment later so the click that ends a drag does not open the lightbox.
    const state = drag.current
    window.setTimeout(() => {
      if (drag.current === state) drag.current = null
    }, 0)
  }

  return (
    <section id="space" className="space section" data-tone="ivory" data-section="space" aria-labelledby="space-title">
      <div className="sheet">
        <header className="space__head cols">
          <h2 id="space-title" className="t-h2" data-reveal="lift">
            {space.headline}
          </h2>
          <p className="t-lede" data-reveal="settle">
            {space.lede}
          </p>
        </header>
      </div>

      <div
        ref={rail}
        className="space__rail"
        role="region"
        aria-label="Photographs of the café"
        tabIndex={0}
        data-lenis-prevent-horizontal=""
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        <ul className="space__track" role="list">
          {rooms.map((room) => {
            const info = slotOf(room.slot)
            const index = viewable.findIndex((v) => v.slot === room.slot)
            return (
              <li className="space__item" role="listitem" key={room.slot} style={{ '--rv': RATIO_VALUE[info.ratio] } as CSSProperties}>
                <Plate
                  slot={room.slot}
                  caption={room.caption}
                  sizes="(min-width: 768px) 60vw, 92vw"
                  onOpen={
                    index >= 0
                      ? () => {
                          if (!drag.current?.moved) setOpen(index)
                        }
                      : undefined
                  }
                />
              </li>
            )
          })}
        </ul>
      </div>

      <div className="sheet space__controls">
        <button type="button" onClick={() => page(-1)} disabled={edges.start} aria-label="Earlier photographs">
          <ArrowLeft size={20} strokeWidth={1.25} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => page(1)} disabled={edges.end} aria-label="More photographs">
          <ArrowRight size={20} strokeWidth={1.25} aria-hidden="true" />
        </button>
      </div>

      <Lightbox images={viewable} index={open} onChange={setOpen} onClose={() => setOpen(null)} label="Photographs of the café" />
    </section>
  )
}
