// Vite forwards /api to the Spring Boot application.
export async function api<T>(path: string, options?: RequestInit): Promise<T> {
    let response: Response
    try {
        response = await fetch('/api' + path, options)
    } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') throw error
        throw new Error('Unable to reach the reservation server. Is the backend running?', { cause: error })
    }

    if (!response.ok) {
        let message = 'Request failed (HTTP ' + response.status + ').'
        try {
            const data = await response.json() as { detail?: string; message?: string }
            message = data.detail || data.message || message
        } catch {
            // The server might return a non-JSON error.
        }
        throw new Error(message)
    }
    return await response.json() as T
}

export function jsonRequest(method: 'POST' | 'PATCH', body: unknown): RequestInit {
    return {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    }
}