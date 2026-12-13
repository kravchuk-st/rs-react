# Changelog

## Session 1 — Project setup and architecture planning

**Date:** 2026-12-13

### 1. Project setup

- Cloned the RS React starter repository.
- Switched to the `functional-components` branch.
- Created a personal working branch: `functional-components_kravchuk-st`.
- Set up Node.js 24.
- Installed pnpm 12.4.1.
- Installed project dependencies using `pnpm install`.
- Started the development server and verified that the starter application runs successfully.

### 2. Initial project verification

Successfully executed all initial checks:

- `pnpm run verify:harness` — passed.
- `pnpm run lint` — passed with 0 warnings and 0 errors.
- `pnpm run build` — passed.
- `pnpm test` — passed (1 test).

### 3. Architecture decisions

#### Decision 1: Use useReducer for saved locations

I chose `useReducer` because the saved locations collection has multiple operations (add, remove, refetch), and each location has its own fetch status (`idle`, `loading`, `success`, `error`). A reducer keeps state update logic in one place, makes state transitions predictable, and allows the reducer to be tested independently.

#### Decision 2: Create a custom useLocalStorage hook

I decided to create a separate `useLocalStorage` custom hook to encapsulate the logic for reading from and writing to localStorage. This separates persistence logic from UI components and allows saved locations to persist across page reloads.

#### Decision 3: Testing strategy

I will use Vitest and React Testing Library to test components, the custom `useLocalStorage` hook, and the reducer.

- Component tests will focus on user-visible behavior and interactions.
- Custom hook tests will verify data persistence and retrieval from localStorage.
- Reducer tests will verify state transitions and collection updates.
- All external API calls will be mocked to prevent real network requests during tests.

Target test coverage:

- Statements: at least 80%.
- Branches: at least 50%.
- Functions: at least 50%.
- Lines: at least 50%.

#### Decision 4: Separate project structure

I chose to organize the application into separate directories for components, hooks, reducers, services, styles, and types. This separates UI components, reusable logic, API communication, styling, state management, and TypeScript definitions.

All TypeScript types are centralized in `src/types/index.ts`.

#### Decision 5: Weather card data

I decided to display the following weather information for each city:

- City name.
- Current temperature.
- Feels-like temperature.
- Minimum and maximum daily temperatures.
- Relative humidity.
- Wind speed.
- Weather conditions.

These fields provide users with a useful overview of current weather conditions.

#### Decision 6: Store weather data in metric units

I chose to store weather data internally in metric units (Celsius and km/h) and convert values to imperial units only when displaying them.

This keeps the data model consistent regardless of the selected display units.

#### Decision 7: Separate API services

I chose to create two independent services:

- `geocoding.ts` — searches for cities and retrieves their coordinates.
- `weather.ts` — retrieves weather information using geographic coordinates.

This separates city search from weather data retrieval and makes both services easier to maintain and test.

#### Decision 8: Handle multiple city search results

I chose to return a list of matching cities rather than automatically selecting the first result. This allows users to select the correct location when multiple cities have the same name.

### 4. Concepts studied

- React Hooks and their role in functional components.
- Differences between `useState` and `useReducer`.
- Reducers, actions, and predictable state transitions.
- Custom Hooks and reusable stateful logic.
- API requests using the Fetch API.
- TypeScript interfaces and type guards.
- Unit testing with Vitest and React Testing Library.

---

## Session 2 — Application structure and API services

**Date:** 2026-12-13

### 1. Project structure

Created directories for organizing the application:

- `src/components/` — React components.
- `src/hooks/` — custom React hooks.
- `src/reducers/` — reducer logic.
- `src/services/` — API services.
- `src/styles/` — global and component styles.
- `src/types/` — TypeScript definitions.

### 2. TypeScript definitions

Extended `src/types/index.ts` with application data models:

- `Units` — measurement system (`metric` or `imperial`).
- `Status` — request status (`idle`, `loading`, `success`, `error`).
- `SavedLocation` — saved city data, coordinates, units, weather information, and request status.
- `WeatherData` — current weather information.
- `GeocodingResult` — city search result with geographic coordinates.

All application types are maintained in a single file: `src/types/index.ts`.

### 3. SearchBar component

Started implementing the city search component.

The component manages its own city input and measurement system using `useState`. On form submission, it passes the trimmed city name and selected units to the parent component through the `onSearch` callback.

### 4. Geocoding service

Implemented `src/services/geocoding.ts` using the Open-Meteo Geocoding API.

The `searchCities` function:

- Accepts a city name and optional `AbortSignal`.
- Trims the search query.
- Skips requests for queries shorter than two characters.
- Sends a request to the geocoding API.
- Returns matching city results with coordinates.
- Supports request cancellation.
- Handles unsuccessful HTTP responses.

### 5. Weather service

Implemented `src/services/weather.ts` using the Open-Meteo Forecast API.

The `fetchWeather` function:

- Accepts latitude, longitude, and an optional `AbortSignal`.
- Validates geographic coordinates.
- Requests current weather and daily minimum/maximum temperatures.
- Supports request cancellation.
- Checks HTTP response status.
- Validates the returned API data.
- Maps the API response to the application's `WeatherData` type.
- Keeps weather values in metric units internally.

Extracted helper functions:

- `isFiniteNumber` — validates numeric values.
- `createWeatherUrl` — builds the API request URL.
- `mapWeatherResponse` — validates and maps the API response.

### 6. Code quality and verification

Successfully executed the following checks after implementing the services:

- `pnpm run lint` — passed with 0 warnings and 0 errors.
- `pnpm run build` — passed.
- `pnpm test` — passed (1 test).

### 7. Current progress

Completed:

- Project setup and initial configuration.
- Initial application architecture.
- TypeScript data models.
- Geocoding API service.
- Weather API service.
- Initial SearchBar implementation.

### 8. Next steps

- Integrate city search into `App.tsx`.
- Display matching cities and allow the user to select one.
- Fetch weather data for the selected city using `useEffect`.
- Integrate the WeatherCard component with real weather data.
- Implement saved locations using `useReducer`.
- Add persistence with the custom `useLocalStorage` hook.
- Implement and test the Error Boundary.
- Add component, hook, reducer, and service tests.
- Complete responsive styling and verify the required test coverage.
