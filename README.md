# Flight Reservation UI

React and TypeScript frontend for the Lexicon Java Fullstack final project. Search simulated flights, compare dates and cabin availability, reserve seats and manage reservations manually or with an AI assistant.

**Backend:** [G62-ProjectTest-FlightBooking-API](https://github.com/TGMaduin/G62-ProjectTest-FlightBooking-API)

## Screenshots

### Flight search

Search by airport, city or country, compare departure dates and
prices, and refine results using advanced filters.

![Flight search interface](docs/screenshots/flight-search.png)

### AI Flight Assistant

Search for flights using natural language. The assistant interacts
with the backend and presents structured, interactive flight cards
alongside its conversational responses.

![AI-assisted flight search](docs/screenshots/ai-assistant.png)

### AI-assisted booking

The assistant collects the required contact details and prepares
a booking for review. No reservation is created until the user
explicitly confirms the pending action.

![AI-assisted booking with explicit user confirmation](docs/screenshots/booking-confirmation.png)

## Technology

React, TypeScript, Vite, Tailwind CSS, React Router and Lucide icons.

## Start the application

1. Start the Spring Boot backend according to its README. It must be available on `http://localhost:8080`, with MySQL running and the environment variables configured.
2. Install Node.js (Node 24 recommended) and npm.
3. In the frontend project directory, run:

   ```bash
   npm ci
   npm run dev
   ```

4. Open the URL printed by Vite (normally [http://localhost:5173](http://localhost:5173)).

The Vite development and preview configurations forward relative `/api` requests to the local backend. The frontend does not contain API keys or connect to OpenAI directly. If deploying outside local development, provide an equivalent reverse proxy for the API.

## Features

### Search flights

- Enter departure and destination by airport IATA code, city or country (English place names).
- Alternatively, explicitly explore destinations from a specific departure airport.
- Choose one departure date, number of travellers and cabin class.
- Compare prices in a rolling seven-day calendar and move backwards or forwards one day at a time (past dates cannot be selected).
- Filter by price, airline, excluded airlines, aircraft type, local departure/arrival times and flight duration.
- Server-side sorting and pagination; optionally include unavailable cabins.
- Flight cards show airline, airports, local times, duration, availability and total price.

### Book and manage reservations

Open a flight to view cabin classes, enter contact details, review the price and confirm. A booking is identified by its reference. The My bookings page searches by email and optional status and requires a separate confirmation before cancellation. Cancelled reservations remain in the history.

### AI Flight Assistant

The chat supports natural-language flight searches, suggested prompts, structured flight and booking cards, explicit confirmation or decline buttons, independent session IDs, a loading indicator and error feedback. It can respond in Swedish or English.

A search card's Book button requests that the assistant prepare a reservation; only the backend confirmation endpoint can perform an AI-initiated booking or cancellation. A successful confirmation automatically refreshes the active flights or bookings page, preserving its last applied search (an updated flight search starts at page one). Chat cards from older messages represent historical results; the backend revalidates current data before any operation.

## Structure

```text
src/
  components/   Search filters, date navigation, flight and booking cards,
                booking dialog, chat and pending-action review
  pages/        Flight search and My bookings
  services/     Shared API wrapper, flight/booking API, chat API, booking events
  types/        TypeScript request/response and frontend filter types
  utils/        Date, time, duration and price formatting
```

The UI uses typed JSON data returned by the backend rather than interpreting AI text as authoritative booking information. A single chosen departure date is translated to identical from/to dates for search and a separate seven-day range for the price calendar.

## Build and static checks

```bash
npm run build
npm run lint
```

To serve the production build locally, use `npm run preview`.

## Manual smoke test

With the backend running, search for CPH to London on a future date within the generated dataset. Navigate dates, book a cabin, find the booking by its contact email and cancel it. Repeat using the AI assistant. Check that seats and prices refresh after confirmed actions; declining a pending review must not alter a booking. Open separate tabs to check chat session isolation.

This is a local educational demo with simulated schedules and prices, not a live reservation or payment system. Use fictional contact details while testing.