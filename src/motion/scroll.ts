/**
 * Page scrolling that works the same with or without smooth scrolling:
 * locking the page behind a dialog, and scrolling to a section.
 * No animation library is imported here, so the /menu page can use it too.
 */

interface SmoothScroller {
  stop(): void
  start(): void
  scrollTo(target: HTMLElement | number, options?: { immediate?: boolean; offset?: number }): void
}

let scroller: SmoothScroller | null = null
let locks = 0

/** Called by SmoothScroll when Lenis starts or stops. */
export function setScroller(next: SmoothScroller | null) {
  scroller = next
  if (next && locks > 0) next.stop()
}

/** Stops the page behind a modal from scrolling. Returns the function that releases it. */
export function lockScroll(): () => void {
  locks++
  if (locks === 1) {
    document.documentElement.classList.add('is-locked')
    scroller?.stop()
  }
  let released = false
  return () => {
    if (released) return
    released = true
    locks = Math.max(0, locks - 1)
    if (locks === 0) {
      document.documentElement.classList.remove('is-locked')
      scroller?.start()
    }
  }
}

/** Scrolls to an element by id, honouring reduced motion and the fixed header. */
export function scrollToId(id: string, { immediate = false } = {}) {
  const target = document.getElementById(id)
  if (!target) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (scroller) scroller.scrollTo(target, { immediate: immediate || reduce })
  else target.scrollIntoView({ behavior: immediate || reduce ? 'auto' : 'smooth', block: 'start' })
}
