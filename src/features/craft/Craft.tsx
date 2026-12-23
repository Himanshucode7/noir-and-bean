import { useRef, useState } from 'react'
import { CraftDrawing } from '@/components/CraftDrawing'
import { Plate } from '@/components/Plate'
import { craft } from '@/content/sections'
import { gsap, registerMotion, ScrollTrigger, useGSAP } from '@/motion/gsap'

/**
 * Where the strip pins: wide, tall enough, and the visitor has not asked for less motion.
 * The same condition is written in src/styles/sections/craft.css; keep the two in step.
 */
const PINNED = '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)'

/**
 * The one pinned set piece on the site. Six plates stand in a strip; as the page scrolls
 * each opens in turn and its sentence takes the line beneath. Without the pin (phones,
 * reduced motion, no script) it is simply six captioned plates in a grid.
 */
export function Craft() {
  const root = useRef<HTMLElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(0)
  const count = craft.steps.length

  useGSAP(
    () => {
      registerMotion()
      const mm = gsap.matchMedia()
      mm.add(PINNED, () => {
        const setBar = bar.current ? gsap.quickSetter(bar.current, 'scaleX') : null
        ScrollTrigger.create({
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          onUpdate(self) {
            setBar?.(self.progress)
            setActive(Math.min(count - 1, Math.floor(self.progress * count)))
          },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section id="craft" ref={root} className="craft" data-tone="noir" data-section="craft" aria-labelledby="craft-title">
      <div className="craft__stage">
        <div className="craft__inner sheet">
          <header className="craft__head">
            <h2 id="craft-title" className="t-h2" data-reveal="lift">
              {craft.headline}
            </h2>
            <p className="t-lede ink-soft" data-reveal="settle">
              {craft.lede}
            </p>
          </header>

          <div className="craft__reel">
          <ol className="craft__strip" role="list">
            {craft.steps.map((step, index) => (
              <li className="craft__step" role="listitem" key={step.name} data-active={index === active ? '' : undefined}>
                <Plate
                  className="craft__plate"
                  slot={step.slot}
                  sizes="(min-width: 1024px) 42vw, (min-width: 640px) 30vw, 46vw"
                  drawing={<CraftDrawing kind={step.drawing} />}
                  develop={false}
                />
                <div className="craft__text">
                  <h3 className="craft__name">
                    <span className="craft__num t-price">{index + 1}</span>
                    {step.name}
                  </h3>
                  <p className="craft__sentence">{step.sentence}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="craft__progress" aria-hidden="true">
            <span ref={bar} />
          </div>
          </div>
        </div>
      </div>
    </section>
  )
}
