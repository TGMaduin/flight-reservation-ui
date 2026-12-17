import type { CabinClass, FlightSortOption } from './flight'
import { today } from '../utils/flightDates'

export interface FlightFilterValues {
    departure: string
    destination: string
    exploreDestinations: boolean
    departureDate: string
    passengerCount: number
    cabinClass: CabinClass
    maxPricePerPassenger: string
    maxTotalPrice: string
    airlines: string
    excludedAirlines: string[]
    aircraftType: string
    departureTimeFrom: string
    departureTimeTo: string
    arrivalTimeFrom: string
    arrivalTimeTo: string
    maxDurationMinutes: string
    includeSoldOut: boolean
    sortBy: FlightSortOption
}

export function initialFilters(): FlightFilterValues {
    return {
        departure: '',
        destination: '',
        exploreDestinations: false,
        departureDate: today(),
        passengerCount: 1,
        cabinClass: 'ECONOMY',
        maxPricePerPassenger: '',
        maxTotalPrice: '',
        airlines: '',
        excludedAirlines: [],
        aircraftType: '',
        departureTimeFrom: '',
        departureTimeTo: '',
        arrivalTimeFrom: '',
        arrivalTimeTo: '',
        maxDurationMinutes: '',
        includeSoldOut: false,
        sortBy: 'PRICE_ASC',
    }
}