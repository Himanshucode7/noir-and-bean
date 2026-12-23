import { expect, test } from '@playwright/test'
import { site } from '../../src/content/site.config.ts'
import { cafeClock, dateChoices, formatTime, hoursTable, openStatus, slotsFor } from '../../src/lib/hours.ts'

/** The café's clock at a given UTC instant. 9 December 2026 is a Wednesday. */
const at = (utc: string) => cafeClock(new Date(utc), site.locale.utcOffsetMinutes)

const slotOptions = {
  slotMinutes: site.reservation.slotMinutes,
  lastSeatingBeforeClose: site.reservation.lastSeatingBeforeClose,
  leadMinutes: site.reservation.leadMinutes,
}

test.describe('café clock', () => {
  test('reads the time in India, not on the visitor’s computer', () => {
    expect(at('2026-12-09T02:00:00Z')).toEqual({ iso: '2026-12-09', day: 'wed', minutes: 7 * 60 + 30 })
  })

  test('turns the date over at midnight in India', () => {
    expect(at('2026-12-09T18:45:00Z')).toEqual({ iso: '2026-12-10', day: 'thu', minutes: 15 })
  })
})

test.describe('opening hours', () => {
  test('formats times the way the café writes them', () => {
    expect(formatTime(8 * 60)).toBe('8 am')
    expect(formatTime(22 * 60)).toBe('10 pm')
    expect(formatTime(12 * 60)).toBe('12 noon')
    expect(formatTime(0)).toBe('midnight')
    expect(formatTime(10 * 60 + 30)).toBe('10:30 am')
    expect(formatTime(8 * 60, { padded: true })).toBe('8:00 am')
  })

  test('joins days that keep the same hours', () => {
    expect(hoursTable(site.hours)).toEqual([
      { label: 'Monday to Thursday', hours: '8 am to 10 pm', days: ['mon', 'tue', 'wed', 'thu'] },
      { label: 'Friday to Sunday', hours: '8 am to 11 pm', days: ['fri', 'sat', 'sun'] },
    ])
  })

  test('says when the café opens, before opening', () => {
    expect(openStatus(at('2026-12-09T02:00:00Z'), site.hours)).toEqual({ isOpen: false, label: 'Opens today at 8 am' })
  })

  test('says until when it is open, during the day', () => {
    expect(openStatus(at('2026-12-09T03:30:00Z'), site.hours)).toEqual({ isOpen: true, label: 'Open today until 10 pm' })
  })

  test('points to tomorrow, after closing', () => {
    // 10 pm on a Wednesday
    expect(openStatus(at('2026-12-09T16:30:00Z'), site.hours)).toEqual({ isOpen: false, label: 'Opens tomorrow at 8 am' })
  })

  test('stays open an hour later from Friday to Sunday', () => {
    // 10:30 pm on Friday 11 December
    expect(openStatus(at('2026-12-11T17:00:00Z'), site.hours)).toEqual({ isOpen: true, label: 'Open today until 11 pm' })
  })
})

test.describe('booking slots', () => {
  test('offers every half hour from opening to the last seating', () => {
    const slots = slotsFor('2026-12-10', at('2026-12-09T02:00:00Z'), site.hours, slotOptions)
    expect(slots[0]).toEqual({ value: '08:00', label: '8:00 am' })
    // Thursday closes at 10 pm; the last table is seated an hour before.
    expect(slots.at(-1)).toEqual({ value: '21:00', label: '9:00 pm' })
    expect(slots).toHaveLength(27)
  })

  test('seats later on Friday to Sunday', () => {
    const slots = slotsFor('2026-12-11', at('2026-12-09T02:00:00Z'), site.hours, slotOptions)
    expect(slots.at(-1)?.value).toBe('22:00')
  })

  test('leaves out times that have passed or are too soon, today', () => {
    // 9:10 am: with 45 minutes' notice, the first table is at 10:00.
    const slots = slotsFor('2026-12-09', at('2026-12-09T03:40:00Z'), site.hours, slotOptions)
    expect(slots[0]?.value).toBe('10:00')
  })

  test('has nothing left late in the evening', () => {
    // 8:30 pm on a Wednesday
    expect(slotsFor('2026-12-09', at('2026-12-09T15:00:00Z'), site.hours, slotOptions)).toEqual([])
  })

  test('never offers a day that has passed', () => {
    expect(slotsFor('2026-12-08', at('2026-12-09T02:00:00Z'), site.hours, slotOptions)).toEqual([])
  })
})

test('lists the next days for the date strip', () => {
  const [today, tomorrow, third] = dateChoices('2026-12-09', 3)
  expect(today).toEqual({ iso: '2026-12-09', weekday: 'Wed', date: '9', month: 'Dec', relative: 'Today', long: 'Wednesday 9 December' })
  expect(tomorrow?.relative).toBe('Tomorrow')
  expect(third).toMatchObject({ iso: '2026-12-11', weekday: 'Fri', relative: '' })
  // Month and year roll over.
  expect(dateChoices('2026-12-31', 2)[1]?.iso).toBe('2027-01-01')
})
