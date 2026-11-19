
export function getDepartureDate(departureTime: string): string {
    return departureTime.slice(0, 10)
}

export function changeDate(date: string, days: number): string {
    const currentDate = new Date(`${date}T12:00:00Z`)

    currentDate.setUTCDate(currentDate.getUTCDate() + days)

    return currentDate.toISOString().slice(0, 10)
}

export function formatFlightDate(date: string): string {
    return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    })
}
