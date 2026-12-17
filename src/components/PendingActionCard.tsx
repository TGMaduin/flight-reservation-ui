import type { PendingAction } from '../types/chat'
import { cabinLabel, formatLocalDateTime, money } from '../utils/flightDates'

interface Props {
    action: PendingAction
    isLoading: boolean
    onConfirm: () => void
    onDecline: () => void
}

export default function PendingActionCard({ action, isLoading, onConfirm, onDecline }: Props) {
    const isBooking = action.type === 'BOOK_FLIGHT'
    return (
        <section className={'rounded-xl border p-4 text-sm ' + (isBooking ? 'border-blue-200 bg-blue-50' : 'border-red-200 bg-red-50')}>
            <h3 className="mb-2 font-bold">{isBooking ? 'Review booking' : 'Review cancellation'}</h3>
            <p className="font-semibold">{action.airline.name} · {action.flightNumber}</p>
            <p className="font-semibold">{action.departureAirport.iataCode} → {action.arrivalAirport.iataCode}</p>
            <div className="mt-2 space-y-1 text-slate-700">
                <p>Departure: {formatLocalDateTime(action.departureLocalTime)}</p>
                <p>Arrival: {formatLocalDateTime(action.arrivalLocalTime)}</p>
                <p>{cabinLabel(action.cabinClass)} · {action.passengerCount} traveller(s)</p>
                <p className="wrap-break-word">Contact: {action.contactName} · {action.contactEmail}</p>
                {action.bookingReference && <p>Reference: <strong>{action.bookingReference}</strong></p>}
                <p className="font-bold">{money(action.totalPrice, action.currency)} total</p>
                <p>{money(action.pricePerPassenger, action.currency)} per traveller</p>
                <p className="text-xs">Review expires at {new Date(action.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. No change has been made yet.</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn btn-secondary flex-1" disabled={isLoading} onClick={onDecline}>Decline</button>
                <button type="button" className={'btn flex-1 ' + (isBooking ? 'btn-primary' : 'btn-danger')} disabled={isLoading} onClick={onConfirm}>
                    {isBooking ? 'Confirm booking' : 'Confirm cancellation'}
                </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">Sending a new chat message replaces this review.</p>
        </section>
    )
}