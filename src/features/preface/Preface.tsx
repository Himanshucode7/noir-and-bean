import { Plate } from '@/components/Plate'
import { preface } from '@/content/sections'

/** The first page after the cover: one sentence set large, a short welcome, one small plate. */
export function Preface() {
  const [first, ...rest] = preface.paragraphs

  return (
    <section className="preface section" data-tone="ivory" data-section="preface" aria-labelledby="preface-title">
      <div className="sheet">
        <h2 id="preface-title" className="preface__title t-h2" data-reveal="lift">
          {preface.headline}
        </h2>

        <div className="preface__grid cols">
          <Plate
            className="preface__plate"
            slot={preface.plate.slot}
            caption={preface.plate.caption}
            sizes="(min-width: 1024px) 31vw, (min-width: 768px) 38vw, 62vw"
          />

          <div className="preface__text">
            <p className="t-lede" data-reveal="settle">
              {first}
            </p>
            {rest.map((paragraph) => (
              <p className="t-body preface__more" key={paragraph} data-reveal="settle">
                {paragraph}
              </p>
            ))}
            <p className="preface__statement t-statement" data-reveal="settle">
              {preface.statement}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
