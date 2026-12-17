import { Plane } from 'lucide-react'
import type { FlightSearchResult } from '../types/flight'
import { cabinLabel, formatDate, formatDuration, localTime, money } from '../utils/flightDates'

interface Props {
    flight: FlightSearchResult
    onSelect: () => void
    compact?: boolean
    disabled?: boolean
}

export default function FlightCard({ flight, onSelect, compact = false, disabled = false }: Props) {
    return (
        <article className={'rounded-xl border border-slate-200 bg-white shadow-sm ' + (compact ? 'p-3' : 'p-5')}>
            <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">{flight.airline.name} · {flight.flightNumber}</span>
                <span>{formatDate(flight.departureLocalTime, true)}</span>
            </div>
            <div className={compact ? 'space-y-3' : 'grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_auto]'}>
                <div>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div>
                            <p className="text-xl font-bold tabular-nums">{localTime(flight.departureLocalTime)}</p>
                            <p className="text-sm font-semibold">{flight.departureAirport.iataCode} <span className="font-normal text-slate-500">{flight.departureAirport.city}</span></p>
                        </div>
                        <div className="flex flex-col items-center text-xs text-slate-500">
                            {formatDuration(flight.durationMinutes)}
                            <Plane className="my-1 text-slate-400" size={18} />
                            Direct
                        </div>
                        <div className="text-right">
                            <p className="text-xl font-bold tabular-nums">{localTime(flight.arrivalLocalTime)}</p>
                            <p className="text-sm font-semibold">{flight.arrivalAirport.iataCode} <span className="font-normal text-slate-500">{flight.arrivalAirport.city}</span></p>
                            {flight.arrivalLocalTime.slice(0, 10) !== flight.departureLocalTime.slice(0, 10) &&
                                <p className="text-xs text-slate-500">{formatDate(flight.arrivalLocalTime, true)}</p>}
                        </div>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">{flight.aircraftType} · {cabinLabel(flight.cabinClass)} · {flight.availableSeats} seats left · Local times</p>
                </div>
                <div className={compact ? 'flex items-center justify-between gap-2 border-t border-slate-100 pt-3' : 'flex min-w-45 flex-col items-end gap-2 border-slate-100 lg:border-l lg:pl-5'}>
                    <div>
                        <p className="text-xl font-bold text-slate-900">{money(flight.totalPrice, flight.currency)}</p>
                        <p className="text-xs text-slate-500">{money(flight.pricePerPassenger, flight.currency)} each · {flight.passengerCount} traveller(s)</p>
                    </div>
                    <button type="button" className="btn btn-primary" disabled={disabled || (compact && !flight.bookable)} onClick={onSelect}>
                        {compact ? (flight.bookable ? 'Book' : 'Unavailable') : 'View cabins'}
                    </button>
                </div>
            </div>
            {!flight.bookable && !compact && <p className="mt-2 text-xs text-amber-700">Not enough seats in this cabin. Other cabins may be available.</p>}
        </article>
    )
}