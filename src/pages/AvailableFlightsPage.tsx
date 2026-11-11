import { useEffect, useState } from 'react'
import { AlertCircle, LoaderCircle } from 'lucide-react'

import FlightCard from '../components/FlightCard'
import { getAvailableFlights } from '../services/flightApi'
import type { AvailableFlight } from '../types/flight'

export default function AvailableFlightsPage() {
    const [flights, setFlights] = useState<AvailableFlight[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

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

            {loading && (
                <div className="flex items-center gap-2 text-slate-600">
                    <LoaderCircle className="animate-spin" size={20} />
                    Loading available flights...
                </div>
            )}

            {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-700">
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
                        <FlightCard key={flight.id} flight={flight} />
                    ))}
                </div>
            )}
        </section>
    )
}