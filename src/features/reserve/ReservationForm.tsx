import { useEffect, useId, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Minus, Plus } from 'lucide-react'
import { occasions, reserve } from '@/content/sections'
import { site } from '@/content/site.config'
import { useCafeClock, cx } from '@/lib/client'
import { addDays, cafeClock, dateChoices, formatLongDate, formatTime, slotsFor, toMinutes, type Slot } from '@/lib/hours'
import { clearOccasionRequest, onOccasionRequested } from '@/lib/occasion'
import { createReservationSchema, type Reservation, type ReservationInput } from './schema'

const RULES = { ...site.reservation, hours: site.hours }
const DAYS_SHOWN = 14
const schema = createReservationSchema(RULES, () => cafeClock(new Date(), site.locale.utcOffsetMinutes))

const EMPTY: ReservationInput = { name: '', email: '', phone: '', date: '', time: '', guests: 2, occasion: 'none', requests: '' }

/** The booking slip: a short form that re-sets itself as a sentence once it is filled in. */
export function ReservationForm() {
  const [done, setDone] = useState<Reservation | null>(null)

  if (site.reservation.mode === 'external' && site.reservation.externalUrl) {
    return (
      <div className="slip__external">
        <p className="t-body">Tables are booked through our reservations partner.</p>
        <a className="btn btn-solid" href={site.reservation.externalUrl} target="_blank" rel="noopener noreferrer">
          Book a table
        </a>
      </div>
    )
  }

  return done ? (
    <Confirmation reservation={done} onAgain={() => setDone(null)} />
  ) : (
    <BookingForm
      onDone={(reservation) => {
        clearOccasionRequest()
        setDone(reservation)
      }}
    />
  )
}

function BookingForm({ onDone }: { onDone: (reservation: Reservation) => void }) {
  const ids = useId()
  const clock = useCafeClock()
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReservationInput, unknown, Reservation>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
    mode: 'onTouched',
  })

  const date = useWatch({ control, name: 'date' })
  const time = useWatch({ control, name: 'time' })
  const guests = useWatch({ control, name: 'guests' })

  const choices = clock ? dateChoices(clock.iso, DAYS_SHOWN) : []
  const slots = clock && date ? slotsFor(date, clock, RULES.hours, RULES) : []
  const lastDay = clock ? addDays(clock.iso, RULES.daysAhead) : undefined

  // Once the café's clock is known, start on the first day that still has a table.
  useEffect(() => {
    if (!clock || getValues('date')) return
    for (let i = 0; i < DAYS_SHOWN; i++) {
      const iso = addDays(clock.iso, i)
      if (slotsFor(iso, clock, RULES.hours, RULES).length) {
        setValue('date', iso)
        return
      }
    }
  }, [clock, getValues, setValue])

  // "Plan a birthday" and similar links elsewhere on the page choose the occasion here.
  useEffect(
    () =>
      onOccasionRequested((id) => {
        setValue('occasion', id)
        if (id === 'group' && Number(getValues('guests')) < 8) setValue('guests', 8)
        if (id === 'coffee-date') setValue('guests', 2)
      }),
    [getValues, setValue],
  )

  const chooseDate = (iso: string) => {
    setValue('date', iso, { shouldValidate: Boolean(errors.date) })
    // Keep the time if the new day still offers it.
    const current = getValues('time')
    if (current && clock && !slotsFor(iso, clock, RULES.hours, RULES).some((slot) => slot.value === current)) {
      setValue('time', '')
    }
  }

  const changeGuests = (delta: number) => {
    const next = Math.min(RULES.maxGuests, Math.max(1, Number(getValues('guests')) + delta))
    setValue('guests', next, { shouldValidate: true })
  }

  const describe = (field: keyof ReservationInput, hint?: boolean) =>
    [errors[field] ? `${ids}-${field}-error` : null, hint ? `${ids}-${field}-hint` : null].filter(Boolean).join(' ') || undefined

  const groups = groupSlots(slots)

  return (
    <form className="slip__form" noValidate onSubmit={handleSubmit(onDone)}>
      {/* ---- when */}
      <fieldset className="slip__group">
        <legend className="field-label">Day</legend>
        <div className="slip__days" data-lenis-prevent-horizontal="">
          {choices.length === 0 ? <span className="slip__days-wait" aria-hidden="true" /> : null}
          {choices.map((choice) => {
            const full = clock ? slotsFor(choice.iso, clock, RULES.hours, RULES).length === 0 : true
            return (
              <label className="slip__day" key={choice.iso} data-full={full ? '' : undefined}>
                <input
                  type="radio"
                  name="date-strip"
                  value={choice.iso}
                  checked={date === choice.iso}
                  disabled={full}
                  onChange={() => chooseDate(choice.iso)}
                  aria-describedby={describe('date')}
                />
                <span className="slip__day-face" aria-hidden="true">
                  <span className="slip__day-week">{choice.relative || choice.weekday}</span>
                  <span className="slip__day-date">{choice.date}</span>
                  <span className="slip__day-month">{choice.month}</span>
                </span>
                <span className="visually-hidden">
                  {choice.long}
                  {full ? ', no tables left' : ''}
                </span>
              </label>
            )
          })}
        </div>
        <div className="slip__other">
          <label htmlFor={`${ids}-date`} className="t-small">
            Further ahead
          </label>
          <input
            id={`${ids}-date`}
            type="date"
            className="field-input"
            min={clock?.iso}
            max={lastDay}
            value={date && !choices.some((choice) => choice.iso === date) ? date : ''}
            onChange={(event) => chooseDate(event.target.value)}
            aria-invalid={errors.date ? true : undefined}
            aria-describedby={describe('date')}
          />
        </div>
        <input type="hidden" {...register('date')} />
        {errors.date ? (
          <p className="field-error" id={`${ids}-date-error`}>
            {errors.date.message}
          </p>
        ) : null}
      </fieldset>

      <div className="slip__pair">
        <div className="slip__field">
          <label className="field-label" htmlFor={`${ids}-time`}>
            Time
          </label>
          <select
            id={`${ids}-time`}
            className="field-input slip__select"
            {...register('time')}
            aria-invalid={errors.time ? true : undefined}
            aria-describedby={describe('time', true)}
            disabled={!date}
          >
            <option value="">{date && slots.length === 0 ? 'No tables left' : 'Choose a time'}</option>
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.slots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {errors.time ? (
            <p className="field-error" id={`${ids}-time-error`}>
              {errors.time.message}
            </p>
          ) : (
            <p className="field-hint" id={`${ids}-time-hint`}>
              {time ? `Held until ${formatTime(toMinutes(time) + 15, { padded: true })}.` : 'Café time, India Standard Time.'}
            </p>
          )}
        </div>

        <div className="slip__field">
          <span className="field-label" id={`${ids}-guests-label`}>
            Guests
          </span>
          <div className="slip__stepper" role="group" aria-labelledby={`${ids}-guests-label`}>
            <button type="button" onClick={() => changeGuests(-1)} disabled={Number(guests) <= 1} aria-label="One guest fewer">
              <Minus size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <output aria-live="polite" className="slip__count">
              {guests} {Number(guests) === 1 ? 'guest' : 'guests'}
            </output>
            <button type="button" onClick={() => changeGuests(1)} disabled={Number(guests) >= RULES.maxGuests} aria-label="One guest more">
              <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <input type="hidden" {...register('guests', { valueAsNumber: true })} />
          {errors.guests ? <p className="field-error">{errors.guests.message}</p> : null}
        </div>
      </div>

      {/* ---- who */}
      <div className="slip__field">
        <label className="field-label" htmlFor={`${ids}-name`}>
          Name
        </label>
        <input
          id={`${ids}-name`}
          className="field-input"
          autoComplete="name"
          {...register('name')}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describe('name')}
        />
        {errors.name ? (
          <p className="field-error" id={`${ids}-name-error`}>
            {errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="slip__pair">
        <div className="slip__field">
          <label className="field-label" htmlFor={`${ids}-email`}>
            Email
          </label>
          <input
            id={`${ids}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            className="field-input"
            {...register('email', { deps: ['phone'] })}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describe('email', true)}
          />
          {errors.email ? (
            <p className="field-error" id={`${ids}-email-error`}>
              {errors.email.message}
            </p>
          ) : (
            <p className="field-hint" id={`${ids}-email-hint`}>
              Email or phone, whichever you prefer.
            </p>
          )}
        </div>
        <div className="slip__field">
          <label className="field-label" htmlFor={`${ids}-phone`}>
            Phone
          </label>
          <input
            id={`${ids}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="field-input"
            {...register('phone', { deps: ['email'] })}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describe('phone')}
          />
          {errors.phone ? (
            <p className="field-error" id={`${ids}-phone-error`}>
              {errors.phone.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="slip__field">
        <label className="field-label" htmlFor={`${ids}-occasion`}>
          Occasion
        </label>
        <select id={`${ids}-occasion`} className="field-input slip__select" {...register('occasion')}>
          {occasions.map((occasion) => (
            <option key={occasion.id} value={occasion.id}>
              {occasion.label}
            </option>
          ))}
        </select>
      </div>

      <div className="slip__field">
        <label className="field-label" htmlFor={`${ids}-requests`}>
          Requests <span className="slip__optional">(optional)</span>
        </label>
        <textarea
          id={`${ids}-requests`}
          className="field-input"
          rows={3}
          maxLength={400}
          placeholder="A window table, a high chair, an allergy we should know about…"
          {...register('requests')}
          aria-invalid={errors.requests ? true : undefined}
          aria-describedby={describe('requests')}
        />
        {errors.requests ? (
          <p className="field-error" id={`${ids}-requests-error`}>
            {errors.requests.message}
          </p>
        ) : null}
      </div>

      <div className="slip__submit">
        <button type="submit" className="btn btn-solid" disabled={isSubmitting}>
          {reserve.submit}
        </button>
        {site.reservation.mode === 'demo' ? <p className="slip__demo t-small">{reserve.demoNote}</p> : null}
      </div>
    </form>
  )
}

function groupSlots(slots: Slot[]) {
  const bands = [
    { label: 'Morning', until: 12 * 60 },
    { label: 'Afternoon', until: 17 * 60 },
    { label: 'Evening', until: 24 * 60 },
  ]
  return bands
    .map((band, index) => ({
      label: band.label,
      slots: slots.filter((slot) => {
        const minutes = toMinutes(slot.value)
        const from = index === 0 ? 0 : bands[index - 1]!.until
        return minutes >= from && minutes < band.until
      }),
    }))
    .filter((band) => band.slots.length > 0)
}

// ---------------------------------------------------------------- confirmation

function sentenceFor(reservation: Reservation) {
  const occasion = occasions.find((o) => o.id === reservation.occasion)
  const guests = `${reservation.guests} ${reservation.guests === 1 ? 'guest' : 'guests'}`
  const when = `${formatLongDate(reservation.date)} at ${formatTime(toMinutes(reservation.time), { padded: true })}`
  const why = occasion && occasion.id !== 'none' ? `, for ${occasion.label.replace(/^A /, 'a ').replace(/^An /, 'an ')}` : ''
  return { guests, when, why }
}

function messageFor(reservation: Reservation): string {
  const { guests, when } = sentenceFor(reservation)
  const occasion = occasions.find((o) => o.id === reservation.occasion)
  return [
    `Hello ${site.brand.name}, I would like to request a table for ${guests} on ${when}.`,
    `Name: ${reservation.name}`,
    reservation.phone ? `Phone: ${reservation.phone}` : null,
    reservation.email ? `Email: ${reservation.email}` : null,
    occasion && occasion.id !== 'none' ? `Occasion: ${occasion.label}` : null,
    reservation.requests ? `Requests: ${reservation.requests}` : null,
  ]
    .filter(Boolean)
    .join('\n')
}

function Confirmation({ reservation, onAgain }: { reservation: Reservation; onAgain: () => void }) {
  const { guests, when, why } = sentenceFor(reservation)
  const firstName = reservation.name.split(/\s+/)[0]
  const message = messageFor(reservation)
  const whatsapp = site.reservation.mode === 'whatsapp' && site.contact.whatsapp ? site.contact.whatsapp.replace(/\D/g, '') : null

  return (
    <div className="slip__done" tabIndex={-1} ref={(node) => node?.focus()} role="status">
      <p className="slip__done-kicker t-caption ink-accent">Thank you, {firstName}.</p>
      <p className="slip__sentence">
        A table for {guests}, on {when}
        {why}.
      </p>

      {site.reservation.mode === 'demo' ? (
        <div className="slip__handoff">
          <p className="t-small">
            <strong className={cx('slip__demo-label')}>This was a demonstration.</strong> Nothing has been sent or stored, and no table is being
            held.
          </p>
          <p className="field-label slip__handoff-head">{reserve.handoffHeading}</p>
          <pre className="slip__message">{message}</pre>
        </div>
      ) : null}

      <div className="slip__done-actions">
        {whatsapp ? (
          <a className="btn btn-solid" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
            Send on WhatsApp
          </a>
        ) : null}
        <button type="button" className="link slip__again" onClick={onAgain}>
          {reserve.again}
        </button>
      </div>
    </div>
  )
}
