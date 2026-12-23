/**
 * A one-line message between sections: a link elsewhere on the page ("Plan a birthday")
 * asks the booking form to choose that occasion before the page scrolls to it.
 * The request is also kept until the form takes it, in case the form's code is still loading.
 */
const EVENT = 'noir:occasion'
let pending: string | null = null

export function requestOccasion(id: string) {
  pending = id
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: id }))
}

/** Calls the handler for any request made before this point, then for every new one. */
export function onOccasionRequested(handler: (id: string) => void): () => void {
  if (pending) handler(pending)
  const listener = (event: Event) => handler((event as CustomEvent<string>).detail)
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}

/** The form has applied the request; later visits to the form start fresh. */
export function clearOccasionRequest() {
  pending = null
}
