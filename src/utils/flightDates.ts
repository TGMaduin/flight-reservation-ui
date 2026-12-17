export function today(): string {
    return new Date().toISOString().slice(0, 10)
}

export function addDays(date: string, days: number): string {
    const value = new Date(date + 'T00:00:00Z')
    value.setUTCDate(value.getUTCDate() + days)
    return value.toISOString().slice(0, 10)
}

// Keep seven dates visible, starting no earlier than today.
export function calendarDates(selectedDate: string, earliestDate = today()): string[] {
    const centeredStart = addDays(selectedDate, -3)
    const start = centeredStart < earliestDate ? earliestDate : centeredStart
    return Array.from({ length: 7 }, (_, index) => addDays(start, index))
}

export function formatDate(date: string, withYear = false): string {
    return new Intl.DateTimeFormat('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        ...(withYear ? { year: 'numeric' } : {}),
        timeZone: 'UTC',
    }).format(new Date(date.slice(0, 10) + 'T00:00:00Z'))
}

// These values already represent the local time at the airport.
export function localTime(value: string): string {
    return value.slice(11, 16)
}

export function formatLocalDateTime(value: string): string {
    return formatDate(value, true) + ' · ' + localTime(value)
}

export function formatDuration(minutes: number): string {
    return Math.floor(minutes / 60) + 'h ' + (minutes % 60) + 'm'
}

export function money(value: number, currency: string): string {
    return new Intl.NumberFormat('en-GB', {
        style: 'currency', currency,
    }).format(value)
}

export function cabinLabel(value: string): string {
    return value.toLowerCase().replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())
}