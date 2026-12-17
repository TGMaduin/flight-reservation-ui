import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Search } from 'lucide-react'
import BookingCard from '../components/BookingCard'
import { cancelBooking, getBookingsByEmail } from '../services/flightApi'
import { subscribeToBookingChanges } from '../services/bookingEvents'
import type { Booking, BookingStatus } from '../types/flight'

interface BookingSearch {
    email: string
    status: BookingStatus | ''
}

export default function BookingsPage() {
    const [email, setEmail] = useState('')
    const [status, setStatus] = useState<BookingStatus | ''>('')
    const [searchedEmail, setSearchedEmail] = useState('')
    const [searchedStatus, setSearchedStatus] = useState<BookingStatus | ''>('')
    const [bookings, setBookings] = useState<Booking[]>([])
    const [loading, setLoading] = useState(false)
    const [confirmReference, setConfirmReference] = useState<string | null>(null)
    const [feedback, setFeedback] = useState('')
    const [error, setError] = useState('')
    const busy = useRef(false)
    const activeSearch = useRef<BookingSearch | null>(null)
    const refreshQueued = useRef(false)
    const mounted = useRef(false)

    const loadBookings = useCallback(async (request: BookingSearch, clearResults = false) => {
        if (busy.current || !mounted.current) return
        busy.current = true
        activeSearch.current = request
        setLoading(true)
        setConfirmReference(null)
        if (clearResults) {
            setFeedback('')
            setSearchedEmail('')
            setBookings([])
        }

        try {
            do {
                refreshQueued.current = false
                setError('')
                try {
                    const data = await getBookingsByEmail(request.email, request.status || undefined)
                    if (!mounted.current) return
                    setBookings(data)
                    setSearchedEmail(request.email)
                    setSearchedStatus(request.status)
                } catch (error) {
                    if (!mounted.current) return
                    setError(error instanceof Error ? error.message : 'Unable to find bookings.')
                    setSearchedEmail('')
                    setBookings([])
                }
            } while (refreshQueued.current && mounted.current)
        } finally {
            busy.current = false
            if (mounted.current) setLoading(false)
        }
    }, [])

    useEffect(() => {
        mounted.current = true
        const unsubscribe = subscribeToBookingChanges(() => {
            const request = activeSearch.current
            if (!request) return
            if (busy.current) {
                refreshQueued.current = true
            } else {
                void loadBookings(request)
            }
        })
        return () => {
            mounted.current = false
            unsubscribe()
        }
    }, [loadBookings])

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (busy.current || !email.trim()) return
        void loadBookings({ email: email.trim(), status }, true)
    }

    async function handleCancellation(booking: Booking) {
        if (busy.current || !booking.cancellable || confirmReference !== booking.bookingReference) return
        busy.current = true
        setLoading(true)
        setError('')
        setFeedback('')
        try {
            const cancelled = await cancelBooking(booking.bookingReference, searchedEmail)
            if (!mounted.current) return
            setBookings(previous => searchedStatus === 'CONFIRMED'
                ? previous.filter(b => b.bookingReference !== cancelled.bookingReference)
                : previous.map(b => b.bookingReference === cancelled.bookingReference ? cancelled : b))
            setFeedback('Booking ' + cancelled.bookingReference + ' has been cancelled. Its seats are available again.')
        } catch (error) {
            if (!mounted.current) return
            setError((error instanceof Error ? error.message : 'Unable to cancel booking.') +
                ' Search again to check the booking status.')
            setSearchedEmail('')
            setBookings([])
        } finally {
            busy.current = false
            if (mounted.current) {
                setConfirmReference(null)
                setLoading(false)
                if (refreshQueued.current && activeSearch.current) {
                    void loadBookings(activeSearch.current)
                }
            }
        }
    }

    return (
        <section>
            <h1 className="mb-2 text-3xl font-bold">My bookings</h1>
            <p className="mb-5 text-slate-600">Find reservations by their contact email.</p>
            <form onSubmit={handleSearch} className="panel mb-6">
                <fieldset disabled={loading} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                    <label className="field flex-1">Contact email
                        <input type="email" required maxLength={254} className="control" placeholder="name@example.com"
                               value={email} onChange={e => setEmail(e.target.value)} />
                    </label>
                    <label className="field">Status
                        <select className="control" value={status} onChange={e => setStatus(e.target.value as BookingStatus | '')}>
                            <option value="">All statuses</option>
                            <option value="CONFIRMED">Confirmed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </label>
                    <button className="btn btn-primary" type="submit"><Search size={18} /> {loading ? 'Please wait...' : 'Find bookings'}</button>
                </fieldset>
            </form>
            {error && <p role="alert" className="error mb-4">{error}</p>}
            {feedback && <p role="status" className="success mb-4">{feedback}</p>}
            {searchedEmail && <div>
                <h2 className="mb-3 font-semibold">{bookings.length} reservation(s) for {searchedEmail}</h2>
                {!bookings.length && <p className="panel text-slate-600">No bookings found for this search.</p>}
                <div className="grid gap-4 lg:grid-cols-2">
                    {bookings.map(booking => (
                        <article key={booking.bookingId} className="panel">
                            <BookingCard booking={booking} />
                            <div className="mt-4 border-t border-slate-100 pt-4">
                                {confirmReference === booking.bookingReference ? (
                                    <div className="space-y-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">
                                        <p>Cancel reservation {booking.bookingReference} for all {booking.passengerCount} traveller(s)?</p>
                                        <div className="flex flex-wrap gap-2">
                                            <button type="button" className="btn btn-secondary" disabled={loading} onClick={() => setConfirmReference(null)}>Keep booking</button>
                                            <button type="button" className="btn btn-danger" disabled={loading} onClick={() => void handleCancellation(booking)}>
                                                {loading ? 'Cancelling...' : 'Confirm cancellation'}
                                            </button>
                                        </div>
                                    </div>
                                ) : <button type="button" className="btn btn-secondary" disabled={!booking.cancellable || loading}
                                            onClick={() => { setConfirmReference(booking.bookingReference); setFeedback(''); setError('') }}>
                                    {booking.cancellable ? 'Cancel booking' : 'Not cancellable'}
                                </button>}
                            </div>
                        </article>
                    ))}
                </div>
            </div>}
        </section>
    )
}