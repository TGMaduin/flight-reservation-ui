
import { useEffect, useState } from 'react'
import {
    AlertCircle,
    CheckCircle,
    LoaderCircle,
} from 'lucide-react'

import FlightCard from '../components/FlightCard'
import BookingForm from '../components/BookingForm'
import FlightFilters from '../components/FlightFilters'
import FlightDateNavigation from '../components/FlightDateNavigation'

import {
    bookFlight,
    getAvailableFlights,
} from '../services/flightApi'

import { filterFlights } from '../utils/filterFlights'
import { getDepartureDate } from '../utils/flightDates'

import {
    defaultFlightFilters,
    type FlightFilterValues,
} from '../types/flightFilters'

import type {
    AvailableFlight,
    BookFlightRequest,
    FlightBooking,
} from '../types/flight'

export default function AvailableFlightsPage() {
    const [flights, setFlights] = useState<AvailableFlight[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [filters, setFilters] = useState<FlightFilterValues>(
        defaultFlightFilters
    )

    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    const [selectedFlight, setSelectedFlight] =
        useState<AvailableFlight | null>(null)

    const [confirmedBooking, setConfirmedBooking] =
        useState<FlightBooking | null>(null)

    // Flights departing on the selected date.
    const dailyFlights = flights.filter(
        (flight) =>
            selectedDate !== null &&
            getDepartureDate(flight.departureTime) === selectedDate
    )

    // Apply search, price and sorting filters.
    const filteredFlights = filterFlights(dailyFlights, filters)

    const maxPriceLimit = Math.max(
        50,
        Math.ceil(
            Math.max(0, ...flights.map((flight) => flight.price)) / 50
        ) * 50
    )

    useEffect(() => {
        let active = true

        async function loadFlights() {
            try {
                const data = await getAvailableFlights()

                if (active) {
                    setFlights(data)

                    if (data.length > 0) {
                        const dates = data
                            .map((flight) => getDepartureDate(flight.departureTime))
                            .sort()

                        setSelectedDate(dates[0])
                    }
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

    function handleResetFilters() {
        setFilters({ ...defaultFlightFilters })
    }

    function handleDateChange(date: string) {
        setSelectedDate(date)
        setSelectedFlight(null)
    }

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
                            Booked for: {confirmedBooking.passengerEmail}
                        </p>
                    </div>
                </div>
            )}

            <div className="grid items-start gap-6 lg:grid-cols-[256px_minmax(0,1fr)]">

                <FlightFilters
                    filters={filters}
                    onChange={setFilters}
                    onReset={handleResetFilters}
                    maxPriceLimit={maxPriceLimit}
                />

                <div className="min-w-0">

                    {selectedFlight && (
                        <div className="mb-6">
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

                    {!loading && !error && selectedDate && (
                        <>
                            <FlightDateNavigation
                                selectedDate={selectedDate}
                                onDateChange={handleDateChange}
                            />

                            <p className="mb-4 text-sm font-medium text-slate-600">
                                Showing {filteredFlights.length} of {dailyFlights.length} available flights
                                for this date
                            </p>

                            {filteredFlights.length === 0 ? (
                                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                                    <p className="font-semibold text-slate-900">
                                        No matching flights found
                                    </p>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Try another date or adjust your filters.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleResetFilters}
                                        className="mt-4 font-medium text-blue-600 hover:text-blue-800"
                                    >
                                        Reset filters
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {filteredFlights.map((flight) => (
                                        <FlightCard
                                            key={flight.id}
                                            flight={flight}
                                            onBook={handleSelectFlight}
                                        />
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    )
}
