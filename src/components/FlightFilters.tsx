import { useId } from 'react'
import type { FormEvent } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import type { Airport, Airline, CabinClass, FlightSortOption } from '../types/flight'
import type { FlightFilterValues } from '../types/flightFilters'
import { today } from '../utils/flightDates'

interface Props {
    filters: FlightFilterValues
    onChange: (filters: FlightFilterValues) => void
    onSearch: () => void
    airports: Airport[]
    airlines: Airline[]
    aircraftTypes: string[]
    loading: boolean
}

export default function FlightFilters({
                                          filters, onChange, onSearch, airports, airlines, aircraftTypes, loading,
                                      }: Props) {
    const airportListId = useId()
    const places = [...new Set(airports.flatMap(a => [a.city, a.country]))].sort()

    function update<K extends keyof FlightFilterValues>(key: K, value: FlightFilterValues[K]) {
        onChange({ ...filters, [key]: value })
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        onSearch()
    }

    return (
        <form className="panel mb-6" onSubmit={submit}>
            <fieldset disabled={loading} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                    <label className="field">
                        From
                        <input className="control" required maxLength={150}
                               list={airportListId} value={filters.departure}
                               placeholder="Airport, city or country"
                               onChange={e => update('departure', e.target.value)} />
                    </label>
                    <label className="field">
                        To
                        <input className="control" required={!filters.exploreDestinations}
                               disabled={filters.exploreDestinations} maxLength={150}
                               list={airportListId} value={filters.exploreDestinations ? '' : filters.destination}
                               placeholder={filters.exploreDestinations ? 'Any destination' : 'Airport, city or country'}
                               onChange={e => update('destination', e.target.value)} />
                    </label>
                    <datalist id={airportListId}>
                        {airports.map(a => <option key={a.id} value={a.iataCode}>{a.city} — {a.name}</option>)}
                        {places.map(place => <option key={place} value={place} />)}
                    </datalist>
                    <label className="field">
                        Departure date
                        <input className="control" type="date" required min={today()}
                               value={filters.departureDate}
                               onChange={e => update('departureDate', e.target.value)} />
                    </label>
                </div>

                <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={filters.exploreDestinations}
                           onChange={e => update('exploreDestinations', e.target.checked)} />
                    Explore any destination from a specific departure airport (IATA code)
                </label>

                <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="field">
                        Travellers
                        <input className="control" type="number" min={1} max={50} required
                               value={Number.isNaN(filters.passengerCount) ? '' : filters.passengerCount}
                               onChange={e => update('passengerCount', e.target.valueAsNumber)} />
                    </label>
                    <label className="field">
                        Cabin class
                        <select className="control" value={filters.cabinClass}
                                onChange={e => update('cabinClass', e.target.value as CabinClass)}>
                            <option value="ECONOMY">Economy</option>
                            <option value="PREMIUM_ECONOMY">Premium economy</option>
                            <option value="BUSINESS">Business</option>
                            <option value="FIRST_CLASS">First class</option>
                        </select>
                    </label>
                    <label className="field">
                        Sort by
                        <select className="control" value={filters.sortBy}
                                onChange={e => update('sortBy', e.target.value as FlightSortOption)}>
                            <option value="PRICE_ASC">Lowest price</option>
                            <option value="PRICE_DESC">Highest price</option>
                            <option value="DEPARTURE_ASC">Earliest departure</option>
                            <option value="DEPARTURE_DESC">Latest departure</option>
                            <option value="ARRIVAL_ASC">Earliest arrival</option>
                            <option value="DURATION_ASC">Shortest duration</option>
                            <option value="AVAILABILITY_DESC">Most seats available</option>
                        </select>
                    </label>
                    <button className="btn btn-primary min-h-10.5" type="submit">
                        <Search size={18} /> {loading ? 'Searching...' : 'Search flights'}
                    </button>
                </div>

                <details className="border-t border-slate-200 pt-4">
                    <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                        <SlidersHorizontal size={17} /> More filters
                    </summary>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <label className="field">
                            Max price per traveller (EUR)
                            <input className="control" type="number" min="0.01" step="0.01"
                                   value={filters.maxPricePerPassenger} onChange={e => update('maxPricePerPassenger', e.target.value)} />
                        </label>
                        <label className="field">
                            Max total price (EUR)
                            <input className="control" type="number" min="0.01" step="0.01"
                                   value={filters.maxTotalPrice} onChange={e => update('maxTotalPrice', e.target.value)} />
                        </label>
                        <label className="field">
                            Airline
                            <select className="control" value={filters.airlines} onChange={e => update('airlines', e.target.value)}>
                                <option value="">All airlines</option>
                                {airlines.map(a => <option key={a.id} value={a.iataCode}>{a.name}</option>)}
                            </select>
                        </label>
                        <label className="field">
                            Aircraft type
                            <select className="control" value={filters.aircraftType} onChange={e => update('aircraftType', e.target.value)}>
                                <option value="">All aircraft</option>
                                {aircraftTypes.map(type => <option key={type}>{type}</option>)}
                            </select>
                        </label>
                        <label className="field">
                            Depart after (local)
                            <input className="control" type="time" value={filters.departureTimeFrom} onChange={e => update('departureTimeFrom', e.target.value)} />
                        </label>
                        <label className="field">
                            Depart before (local)
                            <input className="control" type="time" value={filters.departureTimeTo} onChange={e => update('departureTimeTo', e.target.value)} />
                        </label>
                        <label className="field">
                            Arrive after (local)
                            <input className="control" type="time" value={filters.arrivalTimeFrom} onChange={e => update('arrivalTimeFrom', e.target.value)} />
                        </label>
                        <label className="field">
                            Arrive before (local)
                            <input className="control" type="time" value={filters.arrivalTimeTo} onChange={e => update('arrivalTimeTo', e.target.value)} />
                        </label>
                        <label className="field">
                            Max duration (minutes)
                            <input className="control" type="number" min={1} step={1} value={filters.maxDurationMinutes}
                                   onChange={e => update('maxDurationMinutes', e.target.value)} />
                        </label>
                        <label className="field sm:col-span-2">
                            Exclude airlines (Ctrl-click to select multiple)
                            <select className="control" multiple size={3} value={filters.excludedAirlines}
                                    onChange={e => update('excludedAirlines', Array.from(e.target.selectedOptions, o => o.value))}>
                                {airlines.map(a => <option key={a.id} value={a.iataCode}>{a.name}</option>)}
                            </select>
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={filters.includeSoldOut}
                                   onChange={e => update('includeSoldOut', e.target.checked)} />
                            Include unavailable cabins
                        </label>
                    </div>
                </details>
            </fieldset>
        </form>
    )
}