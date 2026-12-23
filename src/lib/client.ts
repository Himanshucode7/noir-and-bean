/**
 * Values that only exist in the browser (the time, the address bar, media queries).
 * Each hook returns a fixed value on the server and during hydration, then the real one,
 * so the prerendered HTML and the first client render always match.
 */
import { useSyncExternalStore } from 'react'
import { site } from '../content/site.config'
import { cafeClock, type CafeClock } from './hours'

const noop = () => () => {}

// ---- hydrated

export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}

// ---- café clock (ticks every 20 seconds, and when the tab becomes visible again)

let clockSnapshot: CafeClock | null = null

function readClock(): CafeClock {
  const next = cafeClock(new Date(), site.locale.utcOffsetMinutes)
  if (!clockSnapshot || clockSnapshot.iso !== next.iso || clockSnapshot.minutes !== next.minutes) clockSnapshot = next
  return clockSnapshot
}

function subscribeClock(notify: () => void) {
  const id = window.setInterval(notify, 20_000)
  document.addEventListener('visibilitychange', notify)
  return () => {
    window.clearInterval(id)
    document.removeEventListener('visibilitychange', notify)
  }
}

/** The date and time at the café, or null on the server and during hydration. */
export function useCafeClock(): CafeClock | null {
  return useSyncExternalStore(subscribeClock, readClock, () => null)
}

// ---- media queries

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

// ---- ?proof (labels empty photograph mounts with the file they are waiting for)

export function useProofMode(): boolean {
  return useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).has('proof'),
    () => false,
  )
}

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')
