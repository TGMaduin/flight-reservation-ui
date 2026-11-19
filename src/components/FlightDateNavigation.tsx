
import {
    CalendarDays,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react'

import {
    changeDate,
    formatFlightDate,
} from '../utils/flightDates'

interface FlightDateNavigationProps {
    selectedDate: string
    onDateChange: (date: string) => void
}

export default function FlightDateNavigation({
                                                 selectedDate,
                                                 onDateChange,
                                             }: FlightDateNavigationProps) {
    function handlePreviousDay() {
        onDateChange(changeDate(selectedDate, -1))
    }

    function handleNextDay() {
        onDateChange(changeDate(selectedDate, 1))
    }

    return (
        <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={handlePreviousDay}
                    aria-label="Previous day"
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <ChevronLeft size={18} />
                    <span className="hidden sm:inline">Previous</span>
                </button>

                <div className="text-center">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        Departure date
                    </p>

                    <h2 className="mt-1 text-sm font-bold text-slate-900 sm:text-lg">
                        {formatFlightDate(selectedDate)}
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={handleNextDay}
                    aria-label="Next day"
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight size={18} />
                </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 border-t border-slate-100 pt-4">
                <CalendarDays size={18} className="text-blue-600" />

                <label
                    htmlFor="departureDate"
                    className="text-sm font-medium text-slate-600"
                >
                    Jump to date:
                </label>

                <input
                    id="departureDate"
                    type="date"
                    value={selectedDate}
                    onChange={(event) => {
                        if (event.target.value) {
                            onDateChange(event.target.value)
                        }
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
            </div>
        </div>
    )
}
