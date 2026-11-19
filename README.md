# Flight Reservation UI

A flight reservation frontend built with React, TypeScript, Tailwind CSS and Vite for Lexicon Project Test 3.

The application communicates with a provided Spring Boot REST API to display flights, create reservations, look up existing bookings and cancel reservations.

## Features

- View all flights and their availability
- Browse available flights and make reservations
- Look up reservations using a passenger's email address
- Cancel existing reservations
- Navigate flights by departure date
- Search by destination or flight number
- Filter flights by availability and price range
- Adjust the price range using synchronized sliders and numeric inputs
- Sort flights by departure time, price or destination
- Responsive layout for desktop and mobile

## Technologies

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Lucide React

## Prerequisites

To run the complete application locally, you need:

- Node.js and npm (a version compatible with Vite 8)
- Java 25
- Docker Desktop or another running MySQL server
- Git

The backend is maintained separately and is not included in this repository.

**Backend repository:**  
https://github.com/SimonElbrink/G62-ProjectTest-FlightBooking-API

## Getting Started

### 1. Start the MySQL database

The provided backend expects these database settings:

| Setting | Value |
|---|---|
| Host | localhost |
| Port | 3306 |
| Database | flight_booking_db |
| Username | root |
| Password | root |

If no compatible MySQL instance is already running, you can create one using Docker:

```bash
docker run --name flight-booking-mysql -e MYSQL_ROOT_PASSWORD=root -p 3306:3306 -d mysql:8.4
```

For subsequent runs, start the existing container:

```bash
docker start flight-booking-mysql
```

The Spring Boot backend is configured to create the `flight_booking_db` database if it does not exist.

These credentials are for the local development setup only.

### 2. Start the backend

Clone the provided backend repository:

```bash
git clone https://github.com/SimonElbrink/G62-ProjectTest-FlightBooking-API.git
cd G62-ProjectTest-FlightBooking-API
```

On Windows, start the backend using the Maven wrapper:

```powershell
.\mvnw.cmd spring-boot:run
```

On macOS or Linux:

```bash
./mvnw spring-boot:run
```

The backend runs at:

http://localhost:8080

Its flight endpoint is:

http://localhost:8080/api/flights

Make sure MySQL is running before starting the backend.

### 3. Start the frontend

Clone this repository:

```bash
git clone https://github.com/TGMaduin/flight-reservation-ui.git
cd flight-reservation-ui
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open the application at:

http://localhost:5173

Both the frontend and backend must be running for the reservation functionality to work.

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## API Integration

The frontend uses the following backend endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/flights` | Retrieve all flights |
| GET | `/api/flights/available` | Retrieve available flights |
| POST | `/api/flights/{flightId}/book` | Book a flight |
| GET | `/api/flights/bookings?email={email}` | Find reservations |
| DELETE | `/api/flights/{flightId}/cancel?email={email}` | Cancel a reservation |

The API base URL is configured in:

`src/services/flightApi.ts`

```typescript
const API_BASE_URL = 'http://localhost:8080/api/flights'
```

If the backend runs on another address or port, this value must be updated.

## Application Pages

**All Flights (`/`)**  
Displays all scheduled flights, including their availability status. Supports date navigation, search, price filtering, status filtering and sorting.

**Available Flights (`/available`)**  
Displays bookable flights with the same date navigation and filtering tools. Passengers can submit their name and email address to book a flight.

**My Bookings (`/bookings`)**  
Allows passengers to search for existing reservations by email and cancel bookings.

## Notes

- The frontend requires the supplied backend and a running MySQL database.
- Flight data is supplied by the backend; the frontend does not maintain a separate database.
- Reservations are associated with passenger email addresses.
- There is no user authentication in this project.
- Booking confirmation is displayed in the application; the frontend does not send confirmation emails.
- This