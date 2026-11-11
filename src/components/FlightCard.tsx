import { Plane } from 'lucide-react'
import type { Flight, AvailableFlight } from '../types/flight'

interface FlightCardProps {
    flight: Flight | AvailableFlight
    onBook?: (flight: AvailableFlight) => void
}

export default function FlightCard({ flight, onBook }: FlightCardProps) {
    const status = 'status' in flight ? flight.status : 'AVAILABLE'

    return (
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Plane size={20} className="text-blue-600" />
                    <span className="font-semibold text-slate-900">
            {flight.flightNumber}
          </span>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        status === 'AVAILABLE'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                    }`}
                >
          {status}
        </span>
            </div>

            <h2 className="mb-4 text-xl font-bold text-slate-900">
                {flight.destination}
            </h2>

            <div className="space-y-2 text-sm text-slate-600">
                <p>
                    <span className="font-medium">Departure:</span>{' '}
                    {new Date(flight.departureTime).toLocaleString()}
                </p>
                <p>
                    <span className="font-medium">Arrival:</span>{' '}
                    {new Date(flight.arrivalTime).toLocaleString()}
                </p>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xl font-bold text-blue-600">
                    {flight.price.toFixed(2)}
                </p>

                {onBook && status === 'AVAILABLE' && (
                    <button
                        type="button"
                        onClick={() => onBook(flight)}
                        className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700"
                    >
                        Book Flight
                    </button>
                )}
            </div>
        </article>
    )
}