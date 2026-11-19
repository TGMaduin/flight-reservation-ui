
import { useEffect, useState } from 'react'
import { AlertCircle, LoaderCircle } from 'lucide-react'

import FlightCard from '../components/FlightCard'
import FlightFilters from '../components/FlightFilters'
import FlightDateNavigation from '../components/FlightDateNavigation'

import { getAllFlights } from '../services/flightApi'
import { filterFlights } from '../utils/filterFlights'
import { getDepartureDate } from '../utils/flightDates'

import {
    defaultFlightFilters,
    type FlightFilterValues,
} from '../types/flightFilters'

import type { Flight } from '../types/flight'

export default function FlightsPage() {
    const [flights, setFlights] = useState<Flight[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [filters, setFilters] = useState<FlightFilterValues>(
        defaultFlightFilters
    )

    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    // Only include flights departing on the selected date.
    const dailyFlights = flights.filter(
        (flight) =>
            selectedDate !== null &&
            getDepartureDate(flight.departureTime) === selectedDate
    )

    // Apply the existing search, price, status and sorting filters.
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
                const data = await getAllFlights()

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
                    setError('Unable to load flights. Please try again later.')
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

    return (
        <section>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">
                    All Flights
                </h1>

                <p className="mt-2 text-slate-600">
                    Browse all scheduled flights.
                </p>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[256px_minmax(0,1fr)]">

                <FlightFilters
                    filters={filters}
                    onChange={setFilters}
                    onReset={handleResetFilters}
                    showStatus
                    maxPriceLimit={maxPriceLimit}
                />

                <div className="min-w-0">
                    {loading && (
                        <div className="flex items-center gap-2 text-slate-600">
                            <LoaderCircle className="animate-spin" size={20} />
                            Loading flights...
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
                            No flights found.
                        </p>
                    )}

                    {!loading && !error && selectedDate && (
                        <>
                            <FlightDateNavigation
                                selectedDate={selectedDate}
                                onDateChange={setSelectedDate}
                            />

                            <div className="mb-4 flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-600">
                                    Showing {filteredFlights.length} of {dailyFlights.length} flights
                                    for this date
                                </p>
                            </div>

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
