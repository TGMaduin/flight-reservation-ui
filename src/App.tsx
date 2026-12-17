import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { Plane, Ticket } from 'lucide-react'
import FlightsPage from './pages/FlightsPage'
import BookingsPage from './pages/BookingsPage'
import ChatWidget from './components/ChatWidget'

const navigation = [
    { path: '/', label: 'Search flights', icon: Plane },
    { path: '/bookings', label: 'My bookings', icon: Ticket },
]

export default function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen">
                <header className="bg-slate-900 text-white">
                    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8">
                        <div className="flex items-center gap-3 text-xl font-bold">
                            <Plane size={26} />
                            Flight Reservation
                        </div>
                        <nav className="flex flex-wrap gap-2">
                            {navigation.map(({ path, label, icon: Icon }) => (
                                <NavLink key={path} to={path} end={path === '/'}
                                         className={({ isActive }) =>
                                             'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium ' +
                                             (isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800')}>
                                    <Icon size={18} /> {label}
                                </NavLink>
                            ))}
                        </nav>
                    </div>
                </header>
                <main className="mx-auto max-w-7xl px-5 py-8 pb-32 sm:px-8">
                    <Routes>
                        <Route path="/" element={<FlightsPage />} />
                        <Route path="/available" element={<Navigate to="/" replace />} />
                        <Route path="/bookings" element={<BookingsPage />} />
                    </Routes>
                </main>
                <ChatWidget />
            </div>
        </BrowserRouter>
    )
}