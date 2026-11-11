export type FlightStatus = 'AVAILABLE' | 'BOOKED'

export interface Flight {
    id: number
    flightNumber: string
    departureTime: string
    arrivalTime: string
    destination: string
    price: number
    status: FlightStatus
}

export type AvailableFlight = Omit<Flight, 'status'>

export interface FlightBooking extends Flight {
    passengerName: string
    passengerEmail: string
}

export interface BookFlightRequest {
    passengerName: string
    passengerEmail: string
}