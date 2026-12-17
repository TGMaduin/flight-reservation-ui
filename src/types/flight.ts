export type CabinClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST_CLASS'
export type BookingStatus = 'CONFIRMED' | 'CANCELLED'
export type FlightSortOption = 'PRICE_ASC' | 'PRICE_DESC' | 'DEPARTURE_ASC' |
    'DEPARTURE_DESC' | 'ARRIVAL_ASC' | 'DURATION_ASC' | 'AVAILABILITY_DESC'

export interface Airport {
    id: number
    iataCode: string
    name: string
    city: string
    country: string
    timeZone: string
}

export interface Airline {
    id: number
    iataCode: string
    name: string
    country: string
}

export interface FlightRoute {
    flightId: number
    flightNumber: string
    airline: Airline
    departureAirport: Airport
    arrivalAirport: Airport
    departureTime: string
    arrivalTime: string
    departureLocalTime: string
    arrivalLocalTime: string
    durationMinutes: number
    aircraftType: string
}

export interface Cabin {
    flightCabinId: number
    cabinClass: CabinClass
    capacity: number
    availableSeats: number
    pricePerPassenger: number
    totalPrice: number
    currency: string
    bookable: boolean
}

export interface FlightSearchResult extends FlightRoute, Cabin {
    passengerCount: number
}

export interface FlightSearchResponse {
    content: FlightSearchResult[]
    page: number
    size: number
    totalElements: number
    totalPages: number
    first: boolean
    last: boolean
}

export interface FlightDetails extends FlightRoute {
    passengerCount: number
    cabins: Cabin[]
}

export interface CalendarPrice {
    date: string
    lowestPricePerPassenger: number | null
    lowestTotalPrice: number | null
    currency: string
    availableFlights: number
}

export interface Booking extends FlightRoute {
    bookingId: number
    bookingReference: string
    flightCabinId: number
    contactName: string
    contactEmail: string
    cabinClass: CabinClass
    passengerCount: number
    pricePerPassenger: number
    totalPrice: number
    currency: string
    bookingTime: string
    status: BookingStatus
    cancellable: boolean
}

export interface BookingRequest {
    flightCabinId: number
    passengerCount: number
    contactName: string
    contactEmail: string
    expectedPricePerPassenger: number
}