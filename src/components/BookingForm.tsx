
import { useState, type SubmitEvent } from 'react'
import { AlertCircle, LoaderCircle, X } from 'lucide-react'

import type { AvailableFlight, BookFlightRequest } from '../types/flight'

interface BookingFormProps {
    flight: AvailableFlight
    onSubmit: (booking: BookFlightRequest) => Promise<void>
    onCancel: () => void
}

export default function BookingForm({
                                        flight,
                                        onSubmit,
                                        onCancel,
                                    }: BookingFormProps) {
    const [passengerName, setPassengerName] = useState('')
    const [passengerEmail, setPassengerEmail] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {        event.preventDefault()

        setSubmitting(true)
        setError(null)

        try {
            await onSubmit({
                passengerName: passengerName.trim(),
                passengerEmail: passengerEmail.trim(),
            })
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to complete booking. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                        Book Flight
                    </h2>
                    <p className="mt-1 text-slate-600">
                        {flight.flightNumber} – {flight.destination}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                    aria-label="Close booking form"
                >
                    <X size={20} />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <label
                        htmlFor="passengerName"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        Passenger Name
                    </label>

                    <input
                        id="passengerName"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={passengerName}
                        onChange={(event) => setPassengerName(event.target.value)}
                        disabled={submitting}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="Full name"
                    />
                </div>

                <div>
                    <label
                        htmlFor="passengerEmail"
                        className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        Email Address
                    </label>

                    <input
                        id="passengerEmail"
                        type="email"
                        required
                        value={passengerEmail}
                        onChange={(event) => setPassengerEmail(event.target.value)}
                        disabled={submitting}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                        placeholder="name@example.com"
                    />
                </div>

                {error && (
                    <div
                        role="alert"
                        className="flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-700"
                    >
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={submitting}
                        className="flex-1 rounded-lg border border-slate-300 px-4 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {submitting && (
                            <LoaderCircle size={18} className="animate-spin" />
                        )}
                        {submitting ? 'Booking...' : 'Confirm Booking'}
                    </button>
                </div>
            </form>
        </div>
    )
}
