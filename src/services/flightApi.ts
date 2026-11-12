import type {
    AvailableFlight,
    BookFlightRequest,
    Flight,
    FlightBooking,
} from '../types/flight'

const API_BASE_URL = 'http://localhost:8080/api/flights'

async function getErrorMessage(response: Response): Promise<string> {
    try {
        const data: unknown = await response.json()

        if (typeof data === 'object' && data !== null) {
            if ('message' in data && typeof data.message === 'string') {
                return data.message
            }

            if ('detail' in data && typeof data.detail === 'string') {
                return data.detail
            }
        }
    } catch {
        // The response may not contain a JSON error body.
    }

    return `Request failed with status ${response.status}`
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        throw new Error(await getErrorMessage(response))
    }

    return response.json() as Promise<T>
}

export async function getAllFlights(): Promise<Flight[]> {
    const response = await fetch(API_BASE_URL)
    return handleResponse<Flight[]>(response)
}

export async function getAvailableFlights(): Promise<AvailableFlight[]> {
    const response = await fetch(`${API_BASE_URL}/available`)
    return handleResponse<AvailableFlight[]>(response)
}

export async function bookFlight(
    flightId: number,
    booking: BookFlightRequest
): Promise<FlightBooking> {
    const response = await fetch(`${API_BASE_URL}/${flightId}/book`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(booking),
    })

    return handleResponse<FlightBooking>(response)
}

export async function getBookingsByEmail(
    email: string
): Promise<FlightBooking[]> {
    const response = await fetch(
        `${API_BASE_URL}/bookings?email=${encodeURIComponent(email)}`
    )

    return handleResponse<FlightBooking[]>(response)
}

export async function cancelBooking(
    flightId: number,
    email: string
): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/${flightId}/cancel?email=${encodeURIComponent(email)}`,
        {
            method: 'DELETE',
        }
    )

    if (!response.ok) {
        throw new Error(await getErrorMessage(response))
    }
}