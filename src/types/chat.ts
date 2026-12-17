import type {
    Airline, Airport, Booking, CabinClass, FlightDetails, FlightSearchResponse,
} from './flight'

export type ActionType = 'BOOK_FLIGHT' | 'CANCEL_BOOKING'

export interface PendingAction {
    actionId: string
    type: ActionType
    flightId: number
    flightCabinId: number
    flightNumber: string
    airline: Airline
    departureAirport: Airport
    arrivalAirport: Airport
    departureLocalTime: string
    arrivalLocalTime: string
    cabinClass: CabinClass
    passengerCount: number
    pricePerPassenger: number
    totalPrice: number
    currency: string
    contactName: string
    contactEmail: string
    bookingReference: string | null
    expiresAt: string
}

export interface ChatRequest {
    sessionId: string
    message: string
}

export interface ChatResponse {
    sessionId: string
    message: string
    pendingAction: PendingAction | null
    flightSearch: FlightSearchResponse | null
    flightDetails: FlightDetails | null
    bookings: Booking[] | null
}

export interface ConfirmationRequest {
    sessionId: string
    actionId: string
    confirmed: boolean
}

export interface ConfirmationResponse {
    sessionId: string
    success: boolean
    message: string
    booking: Booking | null
}

export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    flightSearch?: FlightSearchResponse | null
    flightDetails?: FlightDetails | null
    bookings?: Booking[] | null
}