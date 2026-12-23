import { experiences, services } from '@/content/sections'
import { requestOccasion } from '@/lib/occasion'

/**
 * Eleven services written as one paragraph of display type instead of a grid of boxes.
 * Each linked phrase leads to that service's practical details, set as a list below.
 */
export function Experiences() {
  return (
    <section id="experiences" className="experiences section" data-tone="velvet" data-section="experiences" aria-labelledby="experiences-title">
      <div className="sheet">
        <h2 id="experiences-title" className="experiences__title t-h2" data-reveal="lift">
          {experiences.headline}
        </h2>

        <p className="experiences__prose" data-reveal="settle">
          {experiences.paragraph.map((part, index) =>
            typeof part === 'string' ? (
              part
            ) : (
              <a key={index} href={`#service-${part[1]}`}>
                {part[0]}
              </a>
            ),
          )}
        </p>

        <div className="experiences__details">
          <h3 className="t-h4 ink-accent">{experiences.detailsHeading}</h3>
          <dl className="experiences__list">
            {services.map((service) => (
              <div className="service" id={`service-${service.id}`} key={service.id}>
                <dt className="t-h4">{service.name}</dt>
                <dd>
                  <p>{service.detail}</p>
                  {service.action.kind === 'reserve' ? (
                    <a
                      className="link service__action"
                      href="#reserve"
                      onClick={() => {
                        if (service.action.kind === 'reserve') requestOccasion(service.action.occasion)
                      }}
                    >
                      {service.action.label}
                    </a>
                  ) : (
                    <a className="link service__action" href={service.action.href}>
                      {service.action.label}
                    </a>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
