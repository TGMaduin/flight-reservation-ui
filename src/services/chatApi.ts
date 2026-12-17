import { api, jsonRequest } from './api'
import type {
    ChatRequest, ChatResponse, ConfirmationRequest, ConfirmationResponse,
} from '../types/chat'

export function sendChatMessage(request: ChatRequest) {
    return api<ChatResponse>('/chat', jsonRequest('POST', request))
}

export function confirmAction(request: ConfirmationRequest) {
    return api<ConfirmationResponse>('/chat/confirm', jsonRequest('POST', request))
}