import { Fragment } from 'react'
import { Plate } from '@/components/Plate'
import { story } from '@/content/sections'

/** A short essay with run-in italic heads, and four photographs of people at the café (hands only). */
export function Story() {
  const { tall, wide, left, right } = story.plates

  return (
    <section id="story" className="story section" data-tone="noir" data-section="story" aria-labelledby="story-title">
      <div className="sheet">
        <h2 id="story-title" className="story__title t-h2" data-reveal="lift">
          {story.headline.map((line, index) => (
            <Fragment key={line}>
              {index > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </h2>

        <div className="story__grid cols">
          <Plate className="story__tall" slot={tall.slot} caption={tall.caption} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 44vw, 72vw" />

          <div className="story__essay">
            {story.passages.map((passage) => (
              <p key={passage.head} data-reveal="settle">
                <em className="story__run-in">{passage.head}</em> {passage.text}
              </p>
            ))}
          </div>

          <Plate className="story__left" slot={left.slot} caption={left.caption} sizes="(min-width: 1024px) 22vw, 44vw" />
          <Plate className="story__wide" slot={wide.slot} caption={wide.caption} sizes="(min-width: 1024px) 46vw, 92vw" />
          <Plate className="story__right" slot={right.slot} caption={right.caption} sizes="(min-width: 1440px) 15vw, (min-width: 1024px) 23vw, 44vw" />
        </div>
      </div>
    </section>
  )
}
