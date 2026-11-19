
import type { Flight, AvailableFlight } from '../types/flight'
import type { FlightFilterValues } from '../types/flightFilters'

export function filterFlights<T extends Flight | AvailableFlight>(
    flights: T[],
    filters: FlightFilterValues
): T[] {
    const search = filters.search.trim().toLowerCase()

    const filtered = flights.filter((flight) => {
        const matchesSearch =
            flight.destination.toLowerCase().includes(search) ||
            flight.flightNumber.toLowerCase().includes(search)

        const matchesStatus =
            filters.status === 'ALL' ||
            ('status' in flight && flight.status === filters.status)

        const matchesMinPrice =
            filters.minPrice === '' ||
            flight.price >= Number(filters.minPrice)

        const matchesMaxPrice =
            filters.maxPrice === '' ||
            flight.price <= Number(filters.maxPrice)

        return (
            matchesSearch &&
            matchesStatus &&
            matchesMinPrice &&
            matchesMaxPrice
        )
    })

    return filtered.sort((a, b) => {
        switch (filters.sortBy) {
            case 'departure-asc':
                return a.departureTime.localeCompare(b.departureTime)

            case 'departure-desc':
                return b.departureTime.localeCompare(a.departureTime)

            case 'price-asc':
                return a.price - b.price

            case 'price-desc':
                return b.price - a.price

            case 'destination':
                return a.destination.localeCompare(b.destination)

            default:
                return 0
        }
    })
}
