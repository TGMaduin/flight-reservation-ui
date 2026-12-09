import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { Plane, CalendarDays, Ticket } from 'lucide-react'

import FlightsPage from './pages/FlightsPage'
import AvailableFlightsPage from './pages/AvailableFlightsPage'
import BookingsPage from './pages/BookingsPage'
import ChatWidget from './components/ChatWidget'

const navigation = [
    { path: '/', label: 'All Flights', icon: Plane },
    { path: '/available', label: 'Available Flights', icon: CalendarDays },
    { path: '/bookings', label: 'My Bookings', icon: Ticket },
]

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-slate-50">
                <header className="bg-slate-900 text-white">
                    <div className="mx-auto max-w-6xl px-6 py-5">
                        <div className="flex items-center gap-3">
                            <Plane size={28} />

                            <span className="text-xl font-bold">
                                Flight Reservation
                            </span>
                        </div>

                        <nav className="mt-6 flex flex-wrap gap-2">
                            {navigation.map(({ path, label, icon: Icon }) => (
                                <NavLink
                                    key={path}
                                    to={path}
                                    end={path === '/'}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-blue-600 text-white'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`
                                    }
                                >
                                    <Icon size={18} />
                                    {label}
                                </NavLink>
                            ))}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-10">
                    <Routes>
                        <Route path="/" element={<FlightsPage />} />
                        <Route
                            path="/available"
                            element={<AvailableFlightsPage />}
                        />
                        <Route
                            path="/bookings"
                            element={<BookingsPage />}
                        />
                    </Routes>
                </main>

                <ChatWidget />
            </div>
        </BrowserRouter>
    )
}

export default App