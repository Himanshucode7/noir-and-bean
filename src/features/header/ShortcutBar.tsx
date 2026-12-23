import { useEffect, useState } from 'react'

const TYPING = 'input, textarea, select'

/**
 * Phones only: Menu, Visit and Reserve, one thumb away. It appears once the cover's own
 * buttons have scrolled off, and steps aside for the keyboard and for the footer.
 */
export function ShortcutBar() {
  const [pastCover, setPastCover] = useState(false)
  const [atEnd, setAtEnd] = useState(false)
  const [typing, setTyping] = useState(false)

  useEffect(() => {
    const cover = document.getElementById('home')
    // Out of the way where it would only repeat itself: on the booking slip and in the footer.
    const ends = [document.getElementById('reserve'), document.querySelector('footer')].filter((el): el is HTMLElement => el !== null)
    const showing = new Set<Element>()
    const coverWatch = new IntersectionObserver(([entry]) => setPastCover(!entry?.isIntersecting), { rootMargin: '-35% 0px 0px 0px' })
    const endWatch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) showing.add(entry.target)
          else showing.delete(entry.target)
        }
        setAtEnd(showing.size > 0)
      },
      { threshold: 0.05 },
    )
    if (cover) coverWatch.observe(cover)
    ends.forEach((el) => endWatch.observe(el))

    const onFocusIn = (event: FocusEvent) => setTyping(event.target instanceof Element && event.target.matches(TYPING))
    const onFocusOut = () => setTyping(false)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)

    return () => {
      coverWatch.disconnect()
      endWatch.disconnect()
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  const visible = pastCover && !atEnd && !typing

  return (
    <nav className="shortcuts" aria-label="Shortcuts" data-visible={visible ? '' : undefined} inert={!visible}>
      <a href="#menu">Menu</a>
      <a href="#visit">Visit</a>
      <a href="#reserve" className="shortcuts__reserve">
        Reserve
      </a>
    </nav>
  )
}
