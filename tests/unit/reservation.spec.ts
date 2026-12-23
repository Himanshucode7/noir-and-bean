import { expect, test } from '@playwright/test'
import { site } from '../../src/content/site.config.ts'
import { createReservationSchema, isPhone } from '../../src/features/reserve/schema.ts'
import { addDays, cafeClock } from '../../src/lib/hours.ts'

// Wednesday 9 December 2026, 9:00 am at the café.
const clock = cafeClock(new Date('2026-12-09T03:30:00Z'), site.locale.utcOffsetMinutes)
const schema = createReservationSchema({ ...site.reservation, hours: site.hours }, () => clock)

const request = {
  name: 'Test Guest',
  email: 'guest@example.com',
  phone: '',
  date: '2026-12-10',
  time: '19:30',
  guests: 2,
  occasion: 'none',
  requests: '',
}

/** The fields that failed, and why. */
function problems(input: Partial<typeof request>) {
  const result = schema.safeParse({ ...request, ...input })
  return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path.join('.'), issue.message]))
}

test('accepts a complete request', () => {
  expect(schema.safeParse(request).success).toBe(true)
})

test('accepts a phone number instead of an email', () => {
  expect(problems({ email: '', phone: '+91 98765 43210' })).toEqual({})
})

test('asks for an email or a phone number', () => {
  expect(problems({ email: '', phone: '' })).toHaveProperty('email', 'Leave an email or a phone number, so the café can confirm.')
})

test('asks for a name', () => {
  expect(problems({ name: ' ' })).toHaveProperty('name', 'Please tell us your name.')
})

test('checks the email and the phone number', () => {
  expect(problems({ email: 'guest@' })).toHaveProperty('email')
  expect(problems({ email: '', phone: '12345' })).toHaveProperty('phone', 'Please enter a phone number of 10 digits or more.')
})

test('turns away a time that has passed today', () => {
  expect(problems({ date: clock.iso, time: '09:00' })).toHaveProperty('time')
  expect(problems({ date: clock.iso, time: '10:00' })).toEqual({})
})

test('turns away a time outside opening hours', () => {
  expect(problems({ time: '22:30' })).toHaveProperty('time')
})

test('keeps bookings within the booking window', () => {
  expect(problems({ date: addDays(clock.iso, -1) })).toHaveProperty('date')
  expect(problems({ date: addDays(clock.iso, site.reservation.daysAhead + 1) })).toHaveProperty('date')
  expect(problems({ date: addDays(clock.iso, site.reservation.daysAhead), time: '12:00' })).toEqual({})
})

test('keeps the party within the largest table', () => {
  expect(problems({ guests: 0 })).toHaveProperty('guests')
  expect(problems({ guests: site.reservation.maxGuests + 1 })).toHaveProperty('guests')
})

test('recognises Indian phone numbers in the usual forms', () => {
  for (const number of ['98765 43210', '+91 98765 43210', '098765-43210', '(0124) 400 0000']) expect(isPhone(number), number).toBe(true)
  for (const number of ['12345', 'call me', '+91 98765 43210 9999']) expect(isPhone(number), number).toBe(false)
})
