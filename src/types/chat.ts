export type ActionType = 'BOOK_FLIGHT' | 'CANCEL_BOOKING'

export interface PendingAction {
    actionId: string
    type: ActionType
    flightId: number
    flightNumber: string
    destination: string
    departureTime: string
    price: number
    passengerName: string
    passengerEmail: string
}

export interface ChatRequest {
    sessionId: string
    message: string
}

export interface ChatResponse {
    sessionId: string
    message: string
    pendingAction: PendingAction | null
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
}

export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
}