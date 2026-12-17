// Notify mounted pages when an AI action has changed a reservation.
const bookingChanged = 'flight-reservation:booking-changed'

export function notifyBookingChanged(): void {
    window.dispatchEvent(new Event(bookingChanged))
}

export function subscribeToBookingChanges(listener: () => void): () => void {
    window.addEventListener(bookingChanged, listener)
    return () => window.removeEventListener(bookingChanged, listener)
}