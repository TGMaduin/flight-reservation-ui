import { useEffect, useState } from 'react'
import {
    AlertCircle,
    CheckCircle,
    LoaderCircle,
} from 'lucide-react'

import FlightCard from '../components/FlightCard'
import BookingForm from '../components/BookingForm'
import { bookFlight, getAvailableFlights } from '../services/flightApi'

import type {
    AvailableFlight,
    BookFlightRequest,
    FlightBooking,
} from '../types/flight'

export default function AvailableFlightsPage() {
    const [flights, setFlights] = useState<AvailableFlight[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [selectedFlight, setSelectedFlight] =
        useState<AvailableFlight | null>(null)

    const [confirmedBooking, setConfirmedBooking] =
        useState<FlightBooking | null>(null)

    useEffect(() => {
        let active = true

        async function loadFlights() {
            try {
                const data = await getAvailableFlights()

                if (active) {
                    setFlights(data)
                }
            } catch {
                if (active) {
                    setError('Unable to load available flights. Please try again later.')
                }
            } finally {
                if (active) {
                    setLoading(false)
                }
            }
        }

        void loadFlights()

        return () => {
            active = false
        }
    }, [])

    function handleSelectFlight(flight: AvailableFlight) {
        setSelectedFlight(flight)
        setConfirmedBooking(null)
    }

    async function handleBooking(booking: BookFlightRequest) {
        if (!selectedFlight) return

        const result = await bookFlight(selectedFlight.id, booking)

        setFlights((currentFlights) =>
            currentFlights.filter((flight) => flight.id !== result.id)
        )

        setConfirmedBooking(result)
        setSelectedFlight(null)
    }

    function handleCancel() {
        setSelectedFlight(null)
    }

    return (
        <section>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">
                    Available Flights
                </h1>
                <p className="mt-2 text-slate-600">
                    Find and book an available flight.
                </p>
            </div>

            {confirmedBooking && (
                <div
                    role="status"
                    className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-5 text-green-800"
                >
                    <CheckCircle size={24} className="shrink-0" />

                    <div>
                        <h2 className="font-bold">
                            Booking Confirmed!
                        </h2>

                        <p className="mt-1">
                            {confirmedBooking.passengerName}, your flight{' '}
                            {confirmedBooking.flightNumber} to{' '}
                            {confirmedBooking.destination} has been booked.
                        </p>

                        <p className="mt-2 text-sm">
                            Confirmation email: {confirmedBooking.passengerEmail}
                        </p>
                    </div>
                </div>
            )}

            {selectedFlight && (
                <div className="mb-8 max-w-xl">
                    <BookingForm
                        key={selectedFlight.id}
                        flight={selectedFlight}
                        onSubmit={handleBooking}
                        onCancel={handleCancel}
                    />
                </div>
            )}

            {loading && (
                <div className="flex items-center gap-2 text-slate-600">
                    <LoaderCircle className="animate-spin" size={20} />
                    Loading available flights...
                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-700"
                >
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {!loading && !error && flights.length === 0 && (
                <p className="text-slate-600">
                    No available flights found.
                </p>
            )}

            {!loading && !error && flights.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2">
                    {flights.map((flight) => (
                        <FlightCard
                            key={flight.id}
                            flight={flight}
                            onBook={handleSelectFlight}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}