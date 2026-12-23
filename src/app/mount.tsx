import { StrictMode, type ReactNode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

/**
 * The build prerenders each page into #app. If that markup is present we hydrate it;
 * in development (an empty #app) we render from scratch.
 */
export function mount(page: ReactNode) {
  const container = document.getElementById('app')
  if (!container) return
  const app = <StrictMode>{page}</StrictMode>

  if (container.firstElementChild) {
    hydrateRoot(container, app, {
      onRecoverableError(error) {
        // A mismatch is repaired by React on the client; keep a note for whoever is developing.
        if (import.meta.env.DEV) console.warn('Recovered from a hydration mismatch:', error)
      },
    })
  } else {
    createRoot(container).render(app)
  }
}
