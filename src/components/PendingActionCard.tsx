import { Plane, AlertTriangle, Check, X } from 'lucide-react'
import type { PendingAction } from '../types/chat'

interface PendingActionCardProps {
    action: PendingAction
    isLoading: boolean
    onConfirm: () => void
    onDecline: () => void
}

export default function PendingActionCard({
                                              action,
                                              isLoading,
                                              onConfirm,
                                              onDecline,
                                          }: PendingActionCardProps) {
    const isBooking = action.type === 'BOOK_FLIGHT'

    const departureTime = new Date(
        action.departureTime
    ).toLocaleString()

    return (
        <div className="space-y-4 rounded-xl border border-blue-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
                <div
                    className={`rounded-lg p-2 ${
                        isBooking
                            ? 'bg-blue-100 text-blue-600'
                            : 'bg-amber-100 text-amber-600'
                    }`}
                >
                    {isBooking ? (
                        <Plane size={22} />
                    ) : (
                        <AlertTriangle size={22} />
                    )}
                </div>

                <div>
                    <h3 className="font-semibold text-slate-900">
                        {isBooking
                            ? 'Confirm booking'
                            : 'Confirm cancellation'}
                    </h3>

                    <p className="text-xs text-slate-500">
                        Review the details below
                    </p>
                </div>
            </div>

            <div className="space-y-3 border-y border-slate-200 py-3 text-sm">
                <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Flight</span>
                    <span className="font-medium text-slate-900">
                        {action.flightNumber}
                    </span>
                </div>

                <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Destination</span>
                    <span className="font-medium text-slate-900">
                        {action.destination}
                    </span>
                </div>

                <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Departure</span>
                    <span className="text-right font-medium text-slate-900">
                        {departureTime}
                    </span>
                </div>

                <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Price</span>
                    <span className="font-semibold text-slate-900">
                        {action.price.toFixed(2)}
                    </span>
                </div>
            </div>

            <div className="text-sm">
                <p className="text-xs text-slate-500">Passenger</p>

                <p className="font-medium text-slate-900">
                    {action.passengerName}
                </p>

                <p className="break-all text-slate-600">
                    {action.passengerEmail}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={onDecline}
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2
                               rounded-lg border border-slate-300 px-3
                               py-2 text-sm font-medium text-slate-700
                               hover:bg-slate-100 disabled:opacity-50"
                >
                    <X size={16} />
                    Decline
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isLoading}
                    className={`flex items-center justify-center gap-2
                                rounded-lg px-3 py-2 text-sm font-medium
                                text-white disabled:opacity-50 ${
                        isBooking
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : 'bg-red-600 hover:bg-red-700'
                    }`}
                >
                    <Check size={16} />
                    Confirm
                </button>
            </div>

            <p className="text-center text-xs text-slate-500">
                Confirmation expires 5 minutes after preparation.
            </p>
        </div>
    )
}