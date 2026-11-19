
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react'

import type {
    FlightFilterValues,
    FlightSortOption,
    FlightStatusFilter,
} from '../types/flightFilters'

interface FlightFiltersProps {
    filters: FlightFilterValues
    onChange: (filters: FlightFilterValues) => void
    onReset: () => void
    showStatus?: boolean
    maxPriceLimit?: number
}

export default function FlightFilters({
                                          filters,
                                          onChange,
                                          onReset,
                                          showStatus = false,
                                          maxPriceLimit = 500,
                                      }: FlightFiltersProps) {

    function updateFilter<K extends keyof FlightFilterValues>(
        key: K,
        value: FlightFilterValues[K]
    ) {
        onChange({
            ...filters,
            [key]: value,
        })
    }

    const priceLimit = Math.max(
        1,
        maxPriceLimit,
        Number(filters.minPrice) || 0,
        Number(filters.maxPrice) || 0
    )

    const minPrice = Math.max(
        0,
        Math.min(priceLimit, Number(filters.minPrice) || 0)
    )

    const maxPrice = filters.maxPrice === ''
        ? priceLimit
        : Math.max(0, Math.min(priceLimit, Number(filters.maxPrice)))

    const minPercent = (minPrice / priceLimit) * 100
    const maxPercent = (maxPrice / priceLimit) * 100

    function handleMinSlider(value: number) {
        updateFilter(
            'minPrice',
            value === 0 ? '' : String(Math.min(value, maxPrice))
        )
    }

    function handleMaxSlider(value: number) {
        const newValue = Math.max(value, minPrice)

        updateFilter(
            'maxPrice',
            newValue === priceLimit ? '' : String(newValue)
        )
    }

    function validateMinPrice() {
        if (filters.minPrice === '') return

        const value = Math.max(0, Number(filters.minPrice))
        updateFilter('minPrice', String(Math.min(value, maxPrice)))
    }

    function validateMaxPrice() {
        if (filters.maxPrice === '') return

        const value = Math.max(0, Number(filters.maxPrice))
        updateFilter('maxPrice', String(Math.max(value, minPrice)))
    }

    const inputClass =
        'w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200'

    return (
        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <SlidersHorizontal size={20} className="text-blue-600" />

                    <h2 className="text-lg font-bold text-slate-900">
                        Filters
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={onReset}
                    className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                >
                    <RotateCcw size={14} />
                    Reset
                </button>
            </div>

            <div className="space-y-6">

                {/* Search */}
                <div>
                    <label
                        htmlFor="flightSearch"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                        Search flights
                    </label>

                    <div className="relative">
                        <Search
                            size={18}
                            className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            id="flightSearch"
                            type="search"
                            value={filters.search}
                            onChange={(event) =>
                                updateFilter('search', event.target.value)
                            }
                            placeholder="Destination or flight no."
                            className={`${inputClass} pl-10`}
                        />
                    </div>
                </div>

                {/* Status */}
                {showStatus && (
                    <div>
                        <label
                            htmlFor="flightStatus"
                            className="mb-2 block text-sm font-semibold text-slate-700"
                        >
                            Availability
                        </label>

                        <select
                            id="flightStatus"
                            value={filters.status}
                            onChange={(event) =>
                                updateFilter(
                                    'status',
                                    event.target.value as FlightStatusFilter
                                )
                            }
                            className={inputClass}
                        >
                            <option value="ALL">All flights</option>
                            <option value="AVAILABLE">Available</option>
                            <option value="BOOKED">Booked</option>
                        </select>
                    </div>
                )}

                {/* Price range */}
                <div>
                    <h3 className="mb-3 text-sm font-semibold text-slate-700">
                        Price range
                    </h3>

                    <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                        <span>0</span>
                        <span>{priceLimit.toFixed(0)}</span>
                    </div>

                    <div className="relative mb-5 h-8">

                        {/* Background track */}
                        <div className="absolute top-1/2 right-0 left-0 h-2 -translate-y-1/2 rounded-full bg-slate-200" />

                        {/* Selected range */}
                        <div
                            className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-blue-500"
                            style={{
                                left: `${minPercent}%`,
                                width: `${Math.max(0, maxPercent - minPercent)}%`,
                            }}
                        />

                        {/* Minimum price handle */}
                        <input
                            type="range"
                            min={0}
                            max={priceLimit}
                            step={1}
                            value={minPrice}
                            onChange={(event) =>
                                handleMinSlider(Number(event.target.value))
                            }
                            aria-label="Minimum price"
                            className="price-range-input absolute inset-0 z-20 h-8 w-full"
                        />

                        {/* Maximum price handle */}
                        <input
                            type="range"
                            min={0}
                            max={priceLimit}
                            step={1}
                            value={maxPrice}
                            onChange={(event) =>
                                handleMaxSlider(Number(event.target.value))
                            }
                            aria-label="Maximum price"
                            className="price-range-input absolute inset-0 z-30 h-8 w-full"
                        />
                    </div>

                    {/* Numeric inputs */}
                    <div className="grid grid-cols-2 gap-2">
                        <div className="min-w-0">
                            <label
                                htmlFor="minPrice"
                                className="mb-1 block text-xs text-slate-500"
                            >
                                Min price
                            </label>

                            <input
                                id="minPrice"
                                type="number"
                                min="0"
                                step="0.01"
                                value={filters.minPrice}
                                onChange={(event) =>
                                    updateFilter('minPrice', event.target.value)
                                }
                                onBlur={validateMinPrice}
                                placeholder="0"
                                className={inputClass}
                            />
                        </div>

                        <div className="min-w-0">
                            <label
                                htmlFor="maxPrice"
                                className="mb-1 block text-xs text-slate-500"
                            >
                                Max price
                            </label>

                            <input
                                id="maxPrice"
                                type="number"
                                min="0"
                                step="0.01"
                                value={filters.maxPrice}
                                onChange={(event) =>
                                    updateFilter('maxPrice', event.target.value)
                                }
                                onBlur={validateMaxPrice}
                                placeholder="Any"
                                className={inputClass}
                            />
                        </div>
                    </div>
                </div>

                {/* Sort */}
                <div>
                    <label
                        htmlFor="flightSort"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                        Sort by
                    </label>

                    <select
                        id="flightSort"
                        value={filters.sortBy}
                        onChange={(event) =>
                            updateFilter(
                                'sortBy',
                                event.target.value as FlightSortOption
                            )
                        }
                        className={inputClass}
                    >
                        <option value="departure-asc">
                            Departure: Earliest first
                        </option>
                        <option value="departure-desc">
                            Departure: Latest first
                        </option>
                        <option value="price-asc">
                            Price: Low to high
                        </option>
                        <option value="price-desc">
                            Price: High to low
                        </option>
                        <option value="destination">
                            Destination: A–Z
                        </option>
                    </select>
                </div>

            </div>
        </aside>
    )
}
