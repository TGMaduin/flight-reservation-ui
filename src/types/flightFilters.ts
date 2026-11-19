export type FlightSortOption =
    | 'departure-asc'
    | 'departure-desc'
    | 'price-asc'
    | 'price-desc'
    | 'destination'

export type FlightStatusFilter = 'ALL' | 'AVAILABLE' | 'BOOKED'

export interface FlightFilterValues {
    search: string
    status: FlightStatusFilter
    minPrice: string
    maxPrice: string
    sortBy: FlightSortOption
}

export const defaultFlightFilters: FlightFilterValues = {
    search: '',
    status: 'ALL',
    minPrice: '',
    maxPrice: '',
    sortBy: 'departure-asc',
}