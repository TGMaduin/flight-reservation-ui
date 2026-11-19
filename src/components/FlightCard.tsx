
import {
    Clock3,
    MapPin,
    Plane,
    PlaneTakeoff,
    Ticket,
} from 'lucide-react'

import type { Flight, AvailableFlight } from '../types/flight'

interface FlightCardProps {
    flight: Flight | AvailableFlight
    onBook?: (flight: AvailableFlight) => void
}

function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    })
}

function formatDuration(departure: string, arrival: string): string {
    const departureTime = new Date(departure).getTime()
    const arrivalTime = new Date(arrival).getTime()

    const totalMinutes = Math.round(
        (arrivalTime - departureTime) / 60000
    )

    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    return `${hours}h ${minutes.toString().padStart(2, '0')}m`
}

export default function FlightCard({ flight, onBook }: FlightCardProps) {
    const status = 'status' in flight ? flight.status : 'AVAILABLE'
    const isAvailable = status === 'AVAILABLE'

    return (
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:p-6">
            <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto] md:items-center md:gap-6">

                {/* Flight identity and destination */}
                <div className="min-w-0">
                    <div className="mb-3 flex items-center gap-2">
                        <PlaneTakeoff size={18} className="text-blue-600" />

                        <span className="text-sm font-semibold text-slate-600">
              {flight.flightNumber}
            </span>

                        <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isAvailable
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-slate-100 text-slate-600'
                            }`}
                        >
              {isAvailable ? 'Available' : 'Booked'}
            </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <MapPin size={18} className="shrink-0 text-slate-400" />

                        <h2 className="text-2xl font-bold text-slate-900">
                            {flight.destination}
                        </h2>
                    </div>
                </div>

                {/* Flight schedule */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div>
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                            Departure
                        </p>

                        <p className="text-xl font-bold text-slate-900">
                            {formatTime(flight.departureTime)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            {formatDate(flight.departureTime)}
                        </p>
                    </div>

                    <div className="flex min-w-20 flex-col items-center gap-2">
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                            <Clock3 size={13} />
                            {formatDuration(
                                flight.departureTime,
                                flight.arrivalTime
                            )}
                        </div>

                        <div className="flex w-full items-center gap-1 text-blue-400">
                            <div className="h-px flex-1 bg-blue-200" />
                            <Plane size={17} />
                            <div className="h-px flex-1 bg-blue-200" />
                        </div>
                    </div>

                    <div className="text-right">
                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                            Arrival
                        </p>

                        <p className="text-xl font-bold text-slate-900">
                            {formatTime(flight.arrivalTime)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            {formatDate(flight.arrivalTime)}
                        </p>
                    </div>
                </div>

                {/* Price and booking action */}
                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-4 md:flex-col md:items-end md:justify-center md:border-t-0 md:border-l md:py-1 md:pl-6">
                    <div className="md:text-right">
                        <p className="mb-1 text-xs text-slate-500">
                            Ticket price
                        </p>

                        <p className="text-2xl font-bold text-blue-600">
                            {flight.price.toFixed(2)}
                        </p>
                    </div>

                    {onBook && isAvailable && (
                        <button
                            type="button"
                            onClick={() => onBook(flight)}
                            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        >
                            <Ticket size={18} />
                            Book Flight
                        </button>
                    )}
                </div>
            </div>
        </article>
    )
}
