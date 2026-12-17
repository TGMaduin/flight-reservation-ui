import type { Booking } from '../types/flight'
import { cabinLabel, formatLocalDateTime, money } from '../utils/flightDates'

interface Props {
    booking: Booking
    compact?: boolean
}

export default function BookingCard({ booking, compact = false }: Props) {
    return (
        <div className={compact ? 'space-y-2 text-sm' : 'space-y-3'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold tracking-wide">{booking.bookingReference}</span>
                <span className={'rounded-full px-2.5 py-1 text-xs font-medium ' +
                    (booking.status === 'CONFIRMED' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600')}>
                    {booking.status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
                </span>
            </div>
            <div>
                <p className="font-semibold">{booking.airline.name} · {booking.flightNumber}</p>
                <p className="font-bold">{booking.departureAirport.iataCode} → {booking.arrivalAirport.iataCode}</p>
                <p className="text-sm text-slate-600">{booking.departureAirport.city} → {booking.arrivalAirport.city}</p>
            </div>
            <div className="space-y-1 text-sm text-slate-600">
                <p>Departure: {formatLocalDateTime(booking.departureLocalTime)}</p>
                <p>Arrival: {formatLocalDateTime(booking.arrivalLocalTime)}</p>
                <p>{cabinLabel(booking.cabinClass)} · {booking.passengerCount} traveller(s)</p>
                <p className="wrap-break-word">Contact: {booking.contactName} · {booking.contactEmail}</p>
            </div>
            <p className="font-bold">{money(booking.totalPrice, booking.currency)} total</p>
        </div>
    )
}