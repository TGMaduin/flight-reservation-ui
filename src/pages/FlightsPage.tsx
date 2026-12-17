import { useCallback, useEffect, useRef, useState } from 'react'
import { LoaderCircle, Plane } from 'lucide-react'
import FlightFilters from '../components/FlightFilters'
import FlightCard from '../components/FlightCard'
import FlightDateNavigation from '../components/FlightDateNavigation'
import BookingForm from '../components/BookingForm'
import { getAirports, getAirlines, getAircraftTypes, getCalendar, searchFlights } from '../services/flightApi'
import { subscribeToBookingChanges } from '../services/bookingEvents'
import { initialFilters } from '../types/flightFilters'
import type { FlightFilterValues } from '../types/flightFilters'
import type { Airport, Airline, Booking, CalendarPrice, FlightSearchResponse, FlightSearchResult } from '../types/flight'
import { formatDate, today } from '../utils/flightDates'

export default function FlightsPage() {
    const [filters, setFilters] = useState(initialFilters)
    const [applied, setApplied] = useState<FlightFilterValues | null>(null)
    const [airports, setAirports] = useState<Airport[]>([])
    const [airlines, setAirlines] = useState<Airline[]>([])
    const [aircraftTypes, setAircraftTypes] = useState<string[]>([])
    const [catalogWarning, setCatalogWarning] = useState('')
    const [results, setResults] = useState<FlightSearchResponse | null>(null)
    const [calendar, setCalendar] = useState<CalendarPrice[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [calendarError, setCalendarError] = useState('')
    const [selectedFlight, setSelectedFlight] = useState<FlightSearchResult | null>(null)
    const [booking, setBooking] = useState<Booking | null>(null)
    const busy = useRef(false)
    const activeSearch = useRef<FlightFilterValues | null>(null)
    const refreshQueued = useRef(false)
    const mounted = useRef(false)

    useEffect(() => {
        let active = true
        Promise.allSettled([getAirports(), getAirlines(), getAircraftTypes()]).then(([a, b, c]) => {
            if (!active) return
            if (a.status === 'fulfilled') setAirports(a.value)
            if (b.status === 'fulfilled') setAirlines(b.value)
            if (c.status === 'fulfilled') setAircraftTypes(c.value)
            if ([a, b, c].some(result => result.status === 'rejected')) {
                setCatalogWarning('Some search suggestions could not be loaded. You can still enter an airport, city or country manually. Reload the page when the backend is running.')
            }
        })
        return () => { active = false }
    }, [])

    const runSearch = useCallback(async (criteria: FlightFilterValues, page = 0, refreshCalendar = true) => {
        if (busy.current || !mounted.current) return
        busy.current = true
        activeSearch.current = criteria
        setLoading(true)
        setApplied(criteria)
        let requestedPage = page
        let reloadCalendar = refreshCalendar

        try {
            do {
                refreshQueued.current = false
                setError('')
                setResults(null)
                if (reloadCalendar) {
                    setCalendar([])
                    setCalendarError('')
                }

                const result = await Promise.allSettled([
                    searchFlights(criteria, requestedPage),
                    reloadCalendar ? getCalendar(criteria) : Promise.resolve(null),
                ])

                if (!mounted.current) return

                if (result[1].status === 'fulfilled' && result[1].value !== null) {
                    setCalendar(result[1].value)
                } else if (result[1].status === 'rejected') {
                    setCalendarError('The price calendar could not be loaded. You can still select a date.')
                }
                if (result[0].status === 'fulfilled') {
                    setResults(result[0].value)
                } else {
                    const reason: unknown = result[0].reason
                    setError(reason instanceof Error ? reason.message : 'Unable to search flights.')
                }

                // If a booking changed during the request, reload fresh data once more.
                requestedPage = 0
                reloadCalendar = true
            } while (refreshQueued.current && mounted.current)
        } finally {
            busy.current = false
            if (mounted.current) setLoading(false)
        }
    }, [])

    useEffect(() => {
        mounted.current = true
        const unsubscribe = subscribeToBookingChanges(() => {
            const criteria = activeSearch.current
            if (!criteria) return
            if (busy.current) {
                refreshQueued.current = true
            } else {
                void runSearch(criteria)
            }
        })
        return () => {
            mounted.current = false
            unsubscribe()
        }
    }, [runSearch])

    function submitSearch() {
        const criteria = { ...filters, departure: filters.departure.trim(), destination: filters.destination.trim() }
        setBooking(null)
        if (!criteria.departure || (!criteria.exploreDestinations && !criteria.destination)) {
            setError('Enter both a departure and a destination.')
            return
        }
        if (criteria.exploreDestinations &&
            (!/^[a-z]{3}$/i.test(criteria.departure) ||
                (airports.length > 0 && !airports.some(a => a.iataCode === criteria.departure.toUpperCase())))) {
            setError('To explore destinations, enter a valid airport IATA code, for example CPH.')
            return
        }
        if (!criteria.departureDate || criteria.departureDate < today()) {
            setError('Choose today or a future departure date.')
            return
        }
        void runSearch(criteria)
    }

    function handleDateChange(date: string) {
        if (!applied || busy.current || date < today() || date === applied.departureDate) return
        // Keep the search form in sync without applying other draft changes.
        setFilters(previous => ({ ...previous, departureDate: date }))
        void runSearch({ ...applied, departureDate: date })
    }

    function handleBooked(newBooking: Booking) {
        setBooking(newBooking)
        setSelectedFlight(null)
        if (applied) void runSearch(applied)
    }

    return (
        <section>
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Find your flight</h1>
                <p className="mt-1 text-slate-600">Search direct, one-way flights. Compare dates, prices and cabin availability.</p>
            </div>
            {catalogWarning && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{catalogWarning}</p>}
            <FlightFilters filters={filters} onChange={setFilters} onSearch={submitSearch}
                           airports={airports} airlines={airlines} aircraftTypes={aircraftTypes} loading={loading} />
            {booking && <div className="success mb-5" role="status">
                <strong>Booking confirmed — {booking.bookingReference}</strong>
                <p>Find your reservation in My bookings using {booking.contactEmail}.</p>
            </div>}
            {error && <p className="error mb-4" role="alert">{error}</p>}
            {calendarError && <p className="mb-4 text-sm text-amber-800">{calendarError}</p>}
            {applied && <FlightDateNavigation calendar={calendar} selectedDate={applied.departureDate}
                                              disabled={loading} onDateChange={handleDateChange} />}
            {loading && <div role="status" className="panel flex items-center gap-2"><LoaderCircle size={20} className="animate-spin" /> Searching flights...</div>}
            {!loading && !applied && <div className="panel flex items-center gap-4 text-slate-600">
                <Plane size={28} className="text-blue-600" />
                <p>Enter your departure and destination to get started. You can search by IATA code, city or country (in English).</p>
            </div>}
            {!loading && results && applied && (
                <div>
                    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                        <div>
                            <h2 className="text-xl font-semibold">{applied.departure} → {applied.exploreDestinations ? 'Anywhere' : applied.destination}</h2>
                            <p className="text-sm text-slate-600">{formatDate(applied.departureDate, true)} · {results.totalElements} matching flights</p>
                        </div>
                        <button className="btn btn-secondary" type="button" onClick={() => void runSearch(applied)}>Refresh availability</button>
                    </div>
                    {results.content.length === 0 ? <p className="panel text-slate-600">No matching flights. Try other dates, cabin classes or filters.</p>
                        : <div className="space-y-3">
                            {results.content.map(flight => <FlightCard key={flight.flightCabinId} flight={flight} onSelect={() => setSelectedFlight(flight)} />)}
                        </div>}
                    {results.totalPages > 1 && <div className="mt-5 flex items-center justify-between gap-2">
                        <button type="button" className="btn btn-secondary" disabled={results.first} onClick={() => void runSearch(applied, results.page - 1, false)}>Previous page</button>
                        <span className="text-sm text-slate-600">Page {results.page + 1} of {results.totalPages}</span>
                        <button type="button" className="btn btn-secondary" disabled={results.last} onClick={() => void runSearch(applied, results.page + 1, false)}>Next page</button>
                    </div>}
                </div>
            )}
            {selectedFlight && <BookingForm flight={selectedFlight} onClose={() => setSelectedFlight(null)} onBooked={handleBooked} />}
        </section>
    )
}