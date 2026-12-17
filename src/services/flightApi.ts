import { api, jsonRequest } from './api'
import type {
    Airport, Airline, Booking, BookingRequest, BookingStatus,
    CalendarPrice, FlightDetails, FlightSearchResponse,
} from '../types/flight'
import type { FlightFilterValues } from '../types/flightFilters'
import { calendarDates } from '../utils/flightDates'

function searchParams(filters: FlightFilterValues): URLSearchParams {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(filters)) {
        if (key === 'departureDate') continue
        if (key === 'destination' && filters.exploreDestinations) continue
        if (Array.isArray(value)) {
            for (const item of value) params.append(key, String(item))
        } else if (String(value).trim() !== '') {
            params.set(key, String(value).trim())
        }
    }
    return params
}

export function searchFlights(filters: FlightFilterValues, page = 0) {
    const params = searchParams(filters)
    params.set('page', String(page))
    params.set('size', '20')
    params.set('departureDateFrom', filters.departureDate)
    params.set('departureDateTo', filters.departureDate)
    return api<FlightSearchResponse>('/flights/search?' + params)
}

export function getCalendar(filters: FlightFilterValues) {
    const params = searchParams(filters)
    const dates = calendarDates(filters.departureDate)
    params.set('departureDateFrom', dates[0])
    params.set('departureDateTo', dates[dates.length - 1])
    return api<CalendarPrice[]>('/flights/calendar?' + params)
}

export function getAirports() {
    return api<Airport[]>('/airports')
}

export function getAirlines() {
    return api<Airline[]>('/airlines')
}

export function getAircraftTypes() {
    return api<string[]>('/flights/aircraft-types')
}

export function getFlightDetails(flightId: number, passengerCount: number, signal?: AbortSignal) {
    return api<FlightDetails>(
        '/flights/' + flightId + '?passengerCount=' + passengerCount, { signal },
    )
}

export function bookFlight(request: BookingRequest) {
    return api<Booking>('/bookings', jsonRequest('POST', request))
}

export function getBookingsByEmail(email: string, status?: BookingStatus) {
    const params = new URLSearchParams({ email })
    if (status) params.set('status', status)
    return api<Booking[]>('/bookings?' + params)
}

export function cancelBooking(reference: string, email: string) {
    return api<Booking>(
        '/bookings/' + encodeURIComponent(reference) + '/cancel',
        jsonRequest('PATCH', { email }),
    )
}