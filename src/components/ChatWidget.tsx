import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { MessageCircle, X, Send, Bot, LoaderCircle } from 'lucide-react'

import { sendChatMessage, confirmAction } from '../services/chatApi'
import type { ChatMessage, PendingAction } from '../types/chat'
import PendingActionCard from './PendingActionCard'

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false)
    const [sessionId] = useState(() => crypto.randomUUID())
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [pendingAction, setPendingAction] =
        useState<PendingAction | null>(null)

    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: crypto.randomUUID(),
            role: 'assistant',
            content:
                'Hello! I can help you find flights, book flights, cancel bookings and view your reservations. How can I help you?',
        },
    ])

    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
        })
    }, [messages, isLoading, isOpen, pendingAction])

    function addMessage(
        role: ChatMessage['role'],
        content: string
    ) {
        setMessages(previous => [
            ...previous,
            {
                id: crypto.randomUUID(),
                role,
                content,
            },
        ])
    }

    async function handleSend(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        const message = input.trim()

        if (!message || isLoading) {
            return
        }

        addMessage('user', message)

        setInput('')
        setError(null)
        setPendingAction(null)
        setIsLoading(true)

        try {
            const response = await sendChatMessage({
                sessionId,
                message,
            })

            addMessage('assistant', response.message)
            setPendingAction(response.pendingAction)
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to reach the AI assistant.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    async function handleConfirmation(confirmed: boolean) {
        if (!pendingAction || isLoading) {
            return
        }

        setIsLoading(true)
        setError(null)

        const action = pendingAction

        const actionLabel =
            action.type === 'BOOK_FLIGHT'
                ? 'booking'
                : 'cancellation'

        addMessage(
            'user',
            confirmed
                ? `Confirm ${actionLabel} for flight ${action.flightNumber}.`
                : `Decline ${actionLabel} for flight ${action.flightNumber}.`
        )

        try {
            const response = await confirmAction({
                sessionId,
                actionId: action.actionId,
                confirmed,
            })

            setPendingAction(null)

            addMessage('assistant', response.message)

            if (!response.success) {
                setError(
                    'The operation could not be completed.'
                )
            }
        } catch (error) {
            setPendingAction(null)

            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to verify the operation result. Check your bookings before trying again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {isOpen ? (
                <section
                    aria-label="AI Flight Assistant"
                    className="flex h-[600px] max-h-[85dvh] w-[400px]
                               max-w-[calc(100vw-3rem)] flex-col
                               overflow-hidden rounded-2xl border
                               border-slate-200 bg-white shadow-2xl"
                >
                    {/* Header */}
                    <header className="flex items-center justify-between bg-slate-900 px-5 py-4 text-white">
                        <div className="flex items-center gap-3">
                            <Bot size={26} />

                            <div>
                                <h2 className="font-semibold">
                                    AI Flight Assistant
                                </h2>

                                <p className="text-xs text-slate-300">
                                    Your personal booking assistant
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="rounded-lg p-2 hover:bg-slate-800"
                            aria-label="Close chat"
                        >
                            <X size={20} />
                        </button>
                    </header>

                    {/* Messages */}
                    <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4">
                        {messages.map(message => (
                            <div
                                key={message.id}
                                className={`flex ${
                                    message.role === 'user'
                                        ? 'justify-end'
                                        : 'justify-start'
                                }`}
                            >
                                <div
                                    className={`max-w-[85%] whitespace-pre-wrap
                                                break-words rounded-2xl px-4
                                                py-3 text-sm ${
                                        message.role === 'user'
                                            ? 'bg-blue-600 text-white'
                                            : 'border border-slate-200 bg-white text-slate-800'
                                    }`}
                                >
                                    {message.content}
                                </div>
                            </div>
                        ))}

                        {pendingAction && (
                            <PendingActionCard
                                action={pendingAction}
                                isLoading={isLoading}
                                onConfirm={() => handleConfirmation(true)}
                                onDecline={() => handleConfirmation(false)}
                            />
                        )}

                        {isLoading && (
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />

                                {pendingAction
                                    ? 'Processing your decision...'
                                    : 'Assistant is thinking...'}
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Message input */}
                    <form
                        onSubmit={handleSend}
                        className="flex gap-2 border-t border-slate-200 bg-white p-4"
                    >
                        <input
                            type="text"
                            value={input}
                            onChange={event => setInput(event.target.value)}
                            placeholder="Type a message..."
                            aria-label="Chat message"
                            maxLength={4000}
                            disabled={isLoading}
                            className="min-w-0 flex-1 rounded-lg border
                                       border-slate-300 px-3 py-2 text-sm
                                       outline-none focus:border-blue-500
                                       focus:ring-2 focus:ring-blue-100
                                       disabled:bg-slate-100"
                        />

                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            aria-label="Send message"
                            className="rounded-lg bg-blue-600 px-4 py-2
                                       text-white hover:bg-blue-700
                                       disabled:cursor-not-allowed
                                       disabled:opacity-50"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </section>
            ) : (
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-3 rounded-full
                               bg-blue-600 px-5 py-4 font-medium
                               text-white shadow-lg transition-colors
                               hover:bg-blue-700"
                    aria-label="Open AI Flight Assistant"
                >
                    <MessageCircle size={24} />
                    AI Assistant
                </button>
            )}
        </div>
    )
}