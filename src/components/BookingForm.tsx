import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Booking, FlightDetails, FlightSearchResult } from '../types/flight'
import { bookFlight, getFlightDetails } from '../services/flightApi'
import { cabinLabel, formatLocalDateTime, money } from '../utils/flightDates'

interface Props {
    flight: FlightSearchResult
    onClose: () => void
    onBooked: (booking: Booking) => void
}

export default function BookingForm({ flight, onClose, onBooked }: Props) {
    const dialog = useRef<HTMLDialogElement>(null)
    const busy = useRef(false)
    const [details, setDetails] = useState<FlightDetails | null>(null)
    const [cabinId, setCabinId] = useState(flight.flightCabinId)
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [review, setReview] = useState(false)

    const cabin = details?.cabins.find(c => c.flightCabinId === cabinId)

    useEffect(() => {
        const element = dialog.current
        element?.showModal()
        const abort = new AbortController()
        getFlightDetails(flight.flightId, flight.passengerCount, abort.signal)
            .then(data => {
                if (!abort.signal.aborted) {
                    setDetails(data)
                    setLoading(false)
                }
            })
            .catch(error => {
                if (!abort.signal.aborted) {
                    setError(error instanceof Error ? error.message : 'Unable to load flight details.')
                    setLoading(false)
                }
            })
        return () => { abort.abort(); element?.close() }
    }, [flight.flightId, flight.passengerCount])

    function reviewBooking(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!cabin?.bookable || !name.trim() || !email.trim()) return
        setReview(true)
    }

    async function confirmBooking() {
        if (!cabin?.bookable || busy.current) return
        busy.current = true
        setSubmitting(true)
        setError('')
        try {
            const booking = await bookFlight({
                flightCabinId: cabin.flightCabinId,
                passengerCount: flight.passengerCount,
                contactName: name.trim(),
                contactEmail: email.trim(),
                expectedPricePerPassenger: cabin.pricePerPassenger,
            })
            onBooked(booking)
        } catch (error) {
            setError((error instanceof Error ? error.message : 'Booking failed.') +
                ' Check My bookings before trying again, then refresh flight availability.')
            setReview(false)
            // Disable re-submission: the price or availability may have changed.
            setDetails(null)
        } finally {
            busy.current = false
            setSubmitting(false)
        }
    }

    return (
        <dialog ref={dialog} onCancel={event => {
            event.preventDefault()
            if (!busy.current) onClose()
        }} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(94vw,560px)] overflow-auto rounded-2xl bg-white p-6 shadow-2xl backdrop:bg-slate-900/50">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold">{review ? 'Review your booking' : 'Flight details'}</h2>
                <button type="button" className="btn btn-secondary" disabled={submitting} onClick={onClose}>Close</button>
            </div>
            <p className="font-semibold">{flight.airline.name} · {flight.flightNumber}</p>
            <p>{flight.departureAirport.iataCode} → {flight.arrivalAirport.iataCode}</p>
            <p className="mb-4 text-sm text-slate-600">{formatLocalDateTime(flight.departureLocalTime)} → {formatLocalDateTime(flight.arrivalLocalTime)}<br />Local times</p>
            {loading && <p role="status">Loading cabins...</p>}
            {error && <p className="error mb-4" role="alert">{error}</p>}
            {details && !review && (
                <form onSubmit={reviewBooking} className="space-y-4">
                    <fieldset className="space-y-2">
                        <legend className="mb-2 font-semibold">Choose a cabin · {flight.passengerCount} traveller(s)</legend>
                        {details.cabins.map(c => (
                            <label key={c.flightCabinId} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-sm has-checked:border-blue-500 has-checked:bg-blue-50">
                                <span className="flex items-center gap-2">
                                    <input type="radio" name="cabin" checked={c.flightCabinId === cabinId}
                                           disabled={!c.bookable} onChange={() => setCabinId(c.flightCabinId)} />
                                    <span><strong>{cabinLabel(c.cabinClass)}</strong><br />{c.availableSeats} seats left</span>
                                </span>
                                <span className="text-right">{money(c.totalPrice, c.currency)} total<br /><span className="text-xs text-slate-500">{money(c.pricePerPassenger, c.currency)} each</span></span>
                            </label>
                        ))}
                    </fieldset>
                    <label className="field">Contact name
                        <input className="control" required maxLength={150} value={name} onChange={e => setName(e.target.value)} />
                    </label>
                    <label className="field">Contact email
                        <input className="control" required type="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} />
                    </label>
                    <button type="submit" className="btn btn-primary w-full" disabled={!cabin?.bookable || !name.trim() || !email.trim()}>Review booking</button>
                </form>
            )}
            {review && cabin && (
                <div className="space-y-4">
                    <div className="rounded-lg bg-slate-50 p-4 text-sm">
                        <p>{cabinLabel(cabin.cabinClass)} · {flight.passengerCount} traveller(s)</p>
                        <p>{name} · {email}</p>
                        <p className="mt-2 font-bold">{money(cabin.totalPrice, cabin.currency)} total</p>
                        <p className="text-slate-600">{money(cabin.pricePerPassenger, cabin.currency)} per traveller</p>
                    </div>
                    <div className="flex gap-2">
                        <button className="btn btn-secondary flex-1" type="button" disabled={submitting} onClick={() => setReview(false)}>Back</button>
                        <button className="btn btn-primary flex-1" type="button" disabled={submitting} onClick={() => void confirmBooking()}>
                            {submitting ? 'Booking...' : 'Confirm booking'}
                        </button>
                    </div>
                </div>
            )}
        </dialog>
    )
}