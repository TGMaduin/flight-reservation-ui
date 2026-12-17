import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { CalendarPrice } from '../types/flight'
import { addDays, calendarDates, formatDate, money, today } from '../utils/flightDates'

interface Props {
    calendar: CalendarPrice[]
    selectedDate: string
    onDateChange: (date: string) => void
    disabled: boolean
}

export default function FlightDateNavigation({ calendar, selectedDate, onDateChange, disabled }: Props) {
    const earliestDate = today()
    const dates = calendarDates(selectedDate, earliestDate)

    return (
        <section className="panel mb-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">
                    Departure dates <span className="text-xs font-normal text-slate-500">· lowest price per traveller</span>
                </h2>
                <div className="flex gap-2">
                    <button type="button" className="btn btn-secondary"
                            disabled={disabled || selectedDate <= earliestDate}
                            aria-label="Previous day"
                            onClick={() => onDateChange(addDays(selectedDate, -1))}>
                        <ChevronLeft size={18} />
                        Previous day
                    </button>
                    <button type="button" className="btn btn-secondary" disabled={disabled}
                            aria-label="Next day"
                            onClick={() => onDateChange(addDays(selectedDate, 1))}>
                        Next day
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {dates.map(date => {
                    const day = calendar.find(item => item.date === date)
                    const active = date === selectedDate
                    return (
                        <button type="button" key={date} disabled={disabled || date < earliestDate}
                                aria-pressed={active}
                                onClick={() => { if (!active) onDateChange(date) }}
                                className={'rounded-lg border p-3 text-left text-sm ' + (active
                                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                                    : 'border-slate-200 hover:bg-slate-50')}>
                            <span className="block text-xs">{formatDate(date)}</span>
                            <strong className="mt-1 block">{day?.lowestPricePerPassenger == null
                                ? '—' : money(day.lowestPricePerPassenger, day.currency)}</strong>
                            <span className="text-xs text-slate-500">
                                {day ? day.availableFlights + ' available' : disabled ? 'Loading prices…' : 'Price unavailable'}
                            </span>
                        </button>
                    )
                })}
            </div>
        </section>
    )
}