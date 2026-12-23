import { z } from 'zod'
import type { HoursRule } from '../../content/site.config.ts'
import { addDays, slotsFor, type CafeClock, type SlotOptions } from '../../lib/hours.ts'

export interface ReservationRules extends SlotOptions {
  hours: readonly HoursRule[]
  maxGuests: number
  daysAhead: number
}

const digitsOf = (value: string) => value.replace(/\D/g, '')

/**
 * Accepts Indian mobiles and landlines in any common form ("98xxx xxxxx", "098…", "+91 98…",
 * "(0124) 4xx xxxx") and other international numbers.
 */
export function isPhone(value: string): boolean {
  if (!/^[+(\d][\d\s().-]*$/.test(value)) return false
  const digits = digitsOf(value)
  return digits.length >= 10 && digits.length <= 13
}

/**
 * The booking form's rules. The clock is read when the form is checked, so a slot that
 * passed while the guest was typing is caught.
 */
export function createReservationSchema(rules: ReservationRules, now: () => CafeClock | null) {
  return z
    .object({
      name: z.string().trim().min(2, 'Please tell us your name.').max(60, 'Please shorten the name to 60 characters.'),
      email: z.union([z.literal(''), z.email('That email address looks incomplete.')]),
      phone: z
        .string()
        .trim()
        .refine((value) => value === '' || isPhone(value), 'Please enter a phone number of 10 digits or more.'),
      date: z.string().min(1, 'Please choose a day.'),
      time: z.string().min(1, 'Please choose a time.'),
      guests: z
        .number({ error: 'Please tell us how many guests.' })
        .int()
        .min(1, 'At least one guest, please.')
        .max(rules.maxGuests, `For more than ${rules.maxGuests} guests, please tell us in your requests.`),
      occasion: z.string(),
      requests: z.string().trim().max(400, 'Please keep requests under 400 characters.'),
    })
    .refine((data) => data.email !== '' || data.phone !== '', {
      path: ['email'],
      error: 'Leave an email or a phone number, so the café can confirm.',
    })
    .superRefine((data, ctx) => {
      const clock = now()
      if (!clock || !data.date) return
      const last = addDays(clock.iso, rules.daysAhead)
      if (data.date < clock.iso || data.date > last) {
        ctx.addIssue({ code: 'custom', path: ['date'], message: `Please choose a day in the next ${rules.daysAhead} days.` })
        return
      }
      if (!data.time) return
      const open = slotsFor(data.date, clock, rules.hours, rules)
      if (!open.some((slot) => slot.value === data.time)) {
        ctx.addIssue({ code: 'custom', path: ['time'], message: 'That time has passed or is not available. Please choose another.' })
      }
    })
}

export type ReservationInput = z.input<ReturnType<typeof createReservationSchema>>
export type Reservation = z.output<ReturnType<typeof createReservationSchema>>
