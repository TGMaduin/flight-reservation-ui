
import { useState, type SubmitEvent } from 'react'
import {
    AlertCircle,
    CheckCircle,
    LoaderCircle,
    Search,
    Ticket,
    Trash2,
} from 'lucide-react'

import {
    cancelBooking,
    getBookingsByEmail,
} from '../services/flightApi'
import type { FlightBooking } from '../types/flight'

export default function BookingsPage() {
    const [email, setEmail] = useState('')
    const [searchedEmail, setSearchedEmail] = useState('')
    const [bookings, setBookings] = useState<FlightBooking[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [searched, setSearched] = useState(false)

    const [cancellingId, setCancellingId] = useState<number | null>(null)
    const [confirmId, setConfirmId] = useState<number | null>(null)

    async function handleSearch(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        const searchEmail = email.trim()

        setLoading(true)
        setError(null)
        setSuccess(null)
        setSearched(false)
        setBookings([])
        setConfirmId(null)

        try {
            const data = await getBookingsByEmail(searchEmail)
            setBookings(data)
            setSearchedEmail(searchEmail)
            setSearched(true)
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to retrieve bookings. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    async function handleCancel(booking: FlightBooking) {
        setCancellingId(booking.id)
        setError(null)
        setSuccess(null)

        try {
            await cancelBooking(booking.id, searchedEmail)

            setBookings((currentBookings) =>
                currentBookings.filter((item) => item.id !== booking.id)
            )

            setSuccess(
                `Flight ${booking.flightNumber} to ${booking.destination} has been cancelled.`
            )
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to cancel booking. Please try again.'
            )
        } finally {
            setCancellingId(null)
            setConfirmId(null)
        }
    }

    return (
        <section>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">
                    My Bookings
                </h1>
                <p className="mt-2 text-slate-600">
                    Search for and manage your flight bookings.
                </p>
            </div>

            <form
                onSubmit={handleSearch}
                className="mb-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
                <label
                    htmlFor="bookingEmail"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Passenger Email
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        id="bookingEmail"
                        type="email"
                        required
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="name@example.com"
                        disabled={loading || cancellingId !== null}
                        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />

                    <button
                        type="submit"
                        disabled={loading || cancellingId !== null}
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {loading ? (
                            <LoaderCircle size={18} className="animate-spin" />
                        ) : (
                            <Search size={18} />
                        )}
                        {loading ? 'Searching...' : 'Find Bookings'}
                    </button>
                </div>
            </form>

            {error && (
                <div
                    role="alert"
                    className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-700"
                >
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {success && (
                <div
                    role="status"
                    className="mb-6 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-700"
                >
                    <CheckCircle size={20} />
                    {success}
                </div>
            )}

            {searched && bookings.length === 0 && (
                <p className="text-slate-600">
                    No bookings found for this email address.
                </p>
            )}

            {searched && bookings.length > 0 && (
                <div>
                    <h2 className="mb-4 text-xl font-semibold text-slate-900">
                        Your Bookings ({bookings.length})
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        {bookings.map((booking) => (
                            <article
                                key={booking.id}
                                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                            >
                                <div className="mb-4 flex items-center gap-2">
                                    <Ticket size={20} className="text-blue-600" />
                                    <span className="font-semibold text-slate-900">
                    {booking.flightNumber}
                  </span>
                                </div>

                                <h3 className="mb-4 text-xl font-bold text-slate-900">
                                    {booking.destination}
                                </h3>

                                <div className="space-y-2 text-sm text-slate-600">
                                    <p>
                                        <span className="font-medium">Passenger:</span>{' '}
                                        {booking.passengerName}
                                    </p>

                                    <p>
                                        <span className="font-medium">Departure:</span>{' '}
                                        {new Date(booking.departureTime).toLocaleString()}
                                    </p>

                                    <p>
                                        <span className="font-medium">Arrival:</span>{' '}
                                        {new Date(booking.arrivalTime).toLocaleString()}
                                    </p>

                                    <p>
                                        <span className="font-medium">Flight ID:</span>{' '}
                                        {booking.id}
                                    </p>
                                </div>

                                <div className="mt-5 border-t border-slate-100 pt-4">
                                    <p className="text-xl font-bold text-blue-600">
                                        {booking.price.toFixed(2)}
                                    </p>
                                </div>

                                <div className="mt-4">
                                    {confirmId === booking.id ? (
                                        <div className="rounded-lg bg-red-50 p-4">
                                            <p className="mb-3 text-sm font-medium text-red-800">
                                                Are you sure you want to cancel this booking?
                                            </p>

                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmId(null)}
                                                    disabled={cancellingId !== null}
                                                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                                >
                                                    Keep Booking
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => void handleCancel(booking)}
                                                    disabled={cancellingId !== null}
                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                                                >
                                                    {cancellingId === booking.id && (
                                                        <LoaderCircle
                                                            size={16}
                                                            className="animate-spin"
                                                        />
                                                    )}
                                                    {cancellingId === booking.id
                                                        ? 'Cancelling...'
                                                        : 'Confirm Cancel'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setConfirmId(booking.id)
                                                setError(null)
                                                setSuccess(null)
                                            }}
                                            disabled={cancellingId !== null}
                                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-3 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                                        >
                                            <Trash2 size={18} />
                                            Cancel Booking
                                        </button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}
