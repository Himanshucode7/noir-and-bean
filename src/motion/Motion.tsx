import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { gsap, MOTION_OK, registerMotion, ScrollTrigger, SplitText, useGSAP } from './gsap'
import { setScroller } from './scroll'

/**
 * Mounted once on the home page. Finds elements by their data attributes and gives each
 * one of the house's five motions. Everything is complete and readable without it:
 * under reduced motion nothing here runs at all.
 *
 *   data-reveal="lift"     headings rise line by line from behind a mask
 *   data-reveal="develop"  a photograph fades up and settles inside its mount
 *   data-reveal="settle"   text and lists rise 12px and fade in
 *   data-reveal="rule"     a hairline draws from left to right
 *   data-drift             an element inside a mount drifts a few percent as the page scrolls
 */
export function Motion() {
  // Smooth scrolling: desktop pointers only, never under reduced motion.
  useEffect(() => {
    registerMotion()
    const wanted = window.matchMedia(`${MOTION_OK} and (hover: hover) and (pointer: fine)`)
    let lenis: Lenis | null = null
    let tick: ((time: number) => void) | null = null

    const start = () => {
      if (lenis) return
      lenis = new Lenis({ anchors: true, stopInertiaOnNavigate: true, lerp: 0.11 })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      setScroller(lenis)
    }

    const stop = () => {
      if (tick) gsap.ticker.remove(tick)
      tick = null
      lenis?.destroy()
      lenis = null
      setScroller(null)
    }

    const sync = () => (wanted.matches ? start() : stop())
    sync()
    wanted.addEventListener('change', sync)
    return () => {
      wanted.removeEventListener('change', sync)
      stop()
    }
  }, [])

  useGSAP(() => {
    registerMotion()
    const mm = gsap.matchMedia()

    mm.add(MOTION_OK, (context) => {
      // Animations started later, from the observers, still belong to this context and revert with it.
      const inContext = <T,>(run: (arg: T) => void) => (arg: T) => context.add(() => run(arg))
      const stops: Array<() => void> = []

      // Lift: split into lines just before the heading is seen, played as it crosses the line.
      const lifts = new Map<HTMLElement, { played: boolean; tween: gsap.core.Tween | null }>()
      stops.push(
        revealOnApproach(
          gsap.utils.toArray<HTMLElement>('[data-reveal="lift"]'),
          12,
          inContext((el: HTMLElement) => {
            const state = { played: false, tween: null as gsap.core.Tween | null }
            lifts.set(el, state)
            SplitText.create(el, {
              type: 'lines',
              mask: 'lines',
              linesClass: 'lift-line',
              autoSplit: true,
              aria: 'none',
              onSplit(self) {
                // Re-split on resize: SplitText carries the progress over to the new tween.
                state.tween = gsap.fromTo(
                  self.lines,
                  { yPercent: 125 },
                  { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: 0.09, paused: !state.played, onComplete: () => self.revert() },
                )
                return state.tween
              },
            })
          }),
          (headings) => {
            for (const el of headings) {
              const state = lifts.get(el)
              if (!state) continue
              state.played = true
              state.tween?.play()
            }
          },
        ),
      )

      // Develop
      const imageOf = (mount: HTMLElement) => mount.querySelector('img')
      stops.push(
        revealOnApproach(
          gsap.utils.toArray<HTMLElement>('[data-reveal="develop"]'),
          8,
          inContext((mount: HTMLElement) => {
            const image = imageOf(mount)
            if (image) gsap.set(image, { opacity: 0, scale: 1.06 })
          }),
          inContext((mounts: HTMLElement[]) => {
            const images = mounts.map(imageOf).filter((image) => image !== null)
            if (images.length) gsap.to(images, { opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out' })
          }),
        ),
      )

      // Settle
      stops.push(
        revealOnApproach(
          gsap.utils.toArray<HTMLElement>('[data-reveal="settle"]'),
          8,
          inContext((el: HTMLElement) => gsap.set(el, { opacity: 0, y: 12 })),
          inContext((batch: HTMLElement[]) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out', stagger: 0.07, clearProps: 'transform' })),
        ),
      )

      // Rule
      stops.push(
        revealOnApproach(
          gsap.utils.toArray<HTMLElement>('[data-reveal="rule"]'),
          6,
          inContext((rule: HTMLElement) => gsap.set(rule, { scaleX: 0 })),
          inContext((rules: HTMLElement[]) => gsap.to(rules, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' })),
        ),
      )

      // Drift
      for (const el of gsap.utils.toArray<HTMLElement>('[data-drift]')) {
        const frame = el.closest<HTMLElement>('[data-drift-frame]') ?? el.parentElement
        if (!frame) continue
        gsap.fromTo(
          el,
          { yPercent: -4 },
          { yPercent: 4, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } },
        )
      }

      return () => stops.forEach((stop) => stop())
    })

    // Layout settles after fonts and late images; keep trigger positions honest.
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh).catch(() => {})
    window.addEventListener('load', refresh, { once: true })

    // Returning through the back/forward cache restores the page mid-scroll.
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh()
    }
    window.addEventListener('pageshow', onShow)

    return () => {
      window.removeEventListener('load', refresh)
      window.removeEventListener('pageshow', onShow)
      mm.revert()
    }
  })

  return null
}

/**
 * Calls `prepare` for each element as it comes within a screen's height below the window,
 * and `play` with the elements that cross the reveal line together (`line` is a percentage of
 * the window's height, up from the bottom). Observers measure nothing when they are set up, so
 * the page opens without a long set-up task on a phone; each reveal costs a moment just before
 * it is seen. Anything already on screen when it first comes near (scrolled past, slid in from
 * the side of a rail, or flung into view) is left exactly as it is.
 */
function revealOnApproach(
  elements: HTMLElement[],
  line: number,
  prepare: (el: HTMLElement) => void,
  play: (els: HTMLElement[]) => void,
): () => void {
  const enter = new IntersectionObserver(
    (entries) => {
      const crossing = entries.filter((entry) => entry.isIntersecting)
      crossing.forEach((entry) => enter.unobserve(entry.target))
      if (crossing.length) play(crossing.map((entry) => entry.target as HTMLElement))
    },
    { rootMargin: `0px 0px -${line}% 0px` },
  )

  const near = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        near.unobserve(entry.target)
        if (entry.boundingClientRect.top < window.innerHeight) continue
        prepare(entry.target as HTMLElement)
        enter.observe(entry.target)
      }
    },
    { rootMargin: '0px 0px 100% 0px' },
  )

  elements.forEach((el) => near.observe(el))
  return () => {
    near.disconnect()
    enter.disconnect()
  }
}
