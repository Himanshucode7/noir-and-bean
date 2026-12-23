/**
 * Opening hours, "open now" and booking slots, all in the café's own time zone.
 *
 * Nothing here uses Intl or the visitor's local clock: the server render and every
 * browser must agree, and a guest in another country should still see café time.
 * This file is import-free except for types, so tests and the build can load it directly.
 */
import type { DayKey, HoursRule } from '../content/site.config.ts'

export const DAY_ORDER: readonly DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
export const WEEK_FROM_MONDAY: readonly DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

export const DAY_NAMES: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export interface CafeClock {
  /** Calendar date at the café, "YYYY-MM-DD". */
  iso: string
  day: DayKey
  /** Minutes since midnight at the café. */
  minutes: number
}

const pad = (n: number) => String(n).padStart(2, '0')

/** The date and time at the café for a given instant. */
export function cafeClock(now: Date, utcOffsetMinutes: number): CafeClock {
  const shifted = new Date(now.getTime() + utcOffsetMinutes * 60_000)
  return {
    iso: `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`,
    day: DAY_ORDER[shifted.getUTCDay()]!,
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  }
}

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

/** "8 am", "10:30 pm", "12 noon". */
export function formatTime(minutes: number, { padded = false } = {}): string {
  const m = ((minutes % 1440) + 1440) % 1440
  const h24 = Math.floor(m / 60)
  const min = m % 60
  if (!padded && h24 === 12 && min === 0) return '12 noon'
  if (!padded && h24 === 0 && min === 0) return 'midnight'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  const suffix = h24 < 12 ? 'am' : 'pm'
  return min === 0 && !padded ? `${h12} ${suffix}` : `${h12}:${pad(min)} ${suffix}`
}

export interface DayHours {
  open: number
  /** May exceed 1440 when the café closes after midnight. */
  close: number
}

export function hoursFor(day: DayKey, rules: readonly HoursRule[]): DayHours | null {
  const rule = rules.find((r) => r.days.includes(day))
  if (!rule) return null
  const open = toMinutes(rule.open)
  let close = toMinutes(rule.close)
  if (close <= open) close += 1440
  return { open, close }
}

const previousDay = (day: DayKey) => DAY_ORDER[(DAY_ORDER.indexOf(day) + 6) % 7]!
const nextDay = (day: DayKey) => DAY_ORDER[(DAY_ORDER.indexOf(day) + 1) % 7]!

export interface OpenStatus {
  isOpen: boolean
  /** One plain sentence: "Open today until 10 pm", "Opens at 8 am", "Opens tomorrow at 8 am". */
  label: string
}

export function openStatus(clock: CafeClock, rules: readonly HoursRule[]): OpenStatus {
  const today = hoursFor(clock.day, rules)

  // Still open from a service that began yesterday and runs past midnight.
  const yesterday = hoursFor(previousDay(clock.day), rules)
  if (yesterday && yesterday.close > 1440 && clock.minutes < yesterday.close - 1440) {
    return { isOpen: true, label: `Open until ${formatTime(yesterday.close)}` }
  }

  if (today && clock.minutes >= today.open && clock.minutes < today.close) {
    return { isOpen: true, label: `Open today until ${formatTime(today.close)}` }
  }
  if (today && clock.minutes < today.open) {
    return { isOpen: false, label: `Opens today at ${formatTime(today.open)}` }
  }

  let day = nextDay(clock.day)
  for (let ahead = 1; ahead <= 7; ahead++) {
    const hours = hoursFor(day, rules)
    if (hours) {
      const when = ahead === 1 ? 'tomorrow' : `on ${DAY_NAMES[day]}`
      return { isOpen: false, label: `Opens ${when} at ${formatTime(hours.open)}` }
    }
    day = nextDay(day)
  }
  return { isOpen: false, label: 'Currently closed' }
}

export interface HoursRow {
  /** "Monday to Thursday", "Friday to Sunday", "Tuesday". */
  label: string
  /** "8 am to 10 pm" or "Closed". */
  hours: string
  days: DayKey[]
}

/** The week as a short table, joining neighbouring days that keep the same hours. */
export function hoursTable(rules: readonly HoursRule[]): HoursRow[] {
  const rows: HoursRow[] = []
  for (const day of WEEK_FROM_MONDAY) {
    const h = hoursFor(day, rules)
    const text = h ? `${formatTime(h.open)} to ${formatTime(h.close)}` : 'Closed'
    const last = rows[rows.length - 1]
    if (last && last.hours === text) last.days.push(day)
    else rows.push({ label: '', hours: text, days: [day] })
  }
  for (const row of rows) {
    const first = DAY_NAMES[row.days[0]!]
    const final = DAY_NAMES[row.days[row.days.length - 1]!]
    row.label = row.days.length === 1 ? first : row.days.length === 2 ? `${first} and ${final}` : `${first} to ${final}`
  }
  return rows
}

// ---------------------------------------------------------------- dates

export function parseIso(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const y = Number(match[1])
  const m = Number(match[2])
  const d = Number(match[3])
  const check = new Date(Date.UTC(y, m - 1, d))
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null
  return { y, m, d }
}

export function addDays(iso: string, days: number): string {
  const p = parseIso(iso)
  if (!p) return iso
  const date = new Date(Date.UTC(p.y, p.m - 1, p.d + days))
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

export function dayOfIso(iso: string): DayKey | null {
  const p = parseIso(iso)
  if (!p) return null
  return DAY_ORDER[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()]!
}

/** "Saturday 12 December". */
export function formatLongDate(iso: string): string {
  const p = parseIso(iso)
  const day = dayOfIso(iso)
  if (!p || !day) return iso
  return `${DAY_NAMES[day]} ${p.d} ${MONTHS[p.m - 1]}`
}

export interface DateChoice {
  iso: string
  /** "Sat" */
  weekday: string
  /** "12" */
  date: string
  /** "Dec" */
  month: string
  /** "Today", "Tomorrow" or "" */
  relative: string
  /** "Saturday 12 December" */
  long: string
}

export function dateChoices(todayIso: string, count: number): DateChoice[] {
  return Array.from({ length: count }, (_, i) => {
    const iso = addDays(todayIso, i)
    const p = parseIso(iso)!
    const day = dayOfIso(iso)!
    return {
      iso,
      weekday: DAY_NAMES[day].slice(0, 3),
      date: String(p.d),
      month: MONTHS[p.m - 1]!.slice(0, 3),
      relative: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : '',
      long: formatLongDate(iso),
    }
  })
}

// ---------------------------------------------------------------- booking slots

export interface SlotOptions {
  slotMinutes: number
  lastSeatingBeforeClose: number
  leadMinutes: number
}

export interface Slot {
  /** "HH:MM", 24-hour. */
  value: string
  /** "10:30 am" */
  label: string
}

/** Bookable times for a date. Past times, and those too soon, are left out for today. */
export function slotsFor(dateIso: string, clock: CafeClock, rules: readonly HoursRule[], options: SlotOptions): Slot[] {
  const day = dayOfIso(dateIso)
  if (!day || dateIso < clock.iso) return []
  const hours = hoursFor(day, rules)
  if (!hours) return []
  const lastSeating = Math.min(hours.close, 1440) - options.lastSeatingBeforeClose
  const earliest = dateIso === clock.iso ? clock.minutes + options.leadMinutes : 0
  const slots: Slot[] = []
  for (let t = hours.open; t <= lastSeating; t += options.slotMinutes) {
    if (t < earliest) continue
    slots.push({ value: `${pad(Math.floor(t / 60))}:${pad(t % 60)}`, label: formatTime(t, { padded: true }) })
  }
  return slots
}
