import type {
    ChatRequest,
    ChatResponse,
    ConfirmationRequest,
    ConfirmationResponse,
} from '../types/chat'

const API_BASE_URL = 'http://localhost:8080/api/chat'

async function postRequest<T>(
    url: string,
    body: unknown
): Promise<T> {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    })

    if (!response.ok) {
        let message = `Request failed with status ${response.status}`

        try {
            const data: unknown = await response.json()

            if (typeof data === 'object' && data !== null) {
                if ('message' in data && typeof data.message === 'string') {
                    message = data.message
                } else if ('detail' in data && typeof data.detail === 'string') {
                    message = data.detail
                }
            }
        } catch {
            // The response may not contain a JSON error body.
        }

        throw new Error(message)
    }

    return response.json() as Promise<T>
}

export async function sendChatMessage(
    request: ChatRequest
): Promise<ChatResponse> {
    return postRequest<ChatResponse>(API_BASE_URL, request)
}

export async function confirmAction(
    request: ConfirmationRequest
): Promise<ConfirmationResponse> {
    return postRequest<ConfirmationResponse>(
        `${API_BASE_URL}/confirm`,
        request
    )
}