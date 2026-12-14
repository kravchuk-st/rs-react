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

---

## Session 3 — Saved locations, persistence, Error Boundary and tests

**Date:** 2026-12-14

> The code in this session was written with the help of an AI assistant (Claude) at my request, on top of
> the architecture decisions from Sessions 1–2. I tested the resulting application manually.

### 1. Starting point

The city search flow (`SearchBar`, `CityList`, `WeatherCard`, `useWeatherSearch`), both API services and
their tests were already in place. The reducer, `useLocalStorage`, the saved locations list and the Error
Boundary were still missing.

### 2. What was implemented

- **Reducer** (`src/reducers/savedLocationsReducer.ts`): pure reducer with the actions `added`, `removed`,
  `refetch_started`, `refetch_succeeded` and `refetch_failed`. Duplicate ids are ignored and unknown ids are
  a no-op. `restoreLocations` turns an interrupted `loading` status into `idle` after a reload.
- **`useLocalStorage`** (`src/hooks/useLocalStorage.ts`): generic hook with lazy reading, an optional type
  guard, and safe fallbacks for corrupted JSON and unavailable or full storage.
- **`useSavedLocations`** (`src/hooks/useSavedLocations.ts`): connects `useReducer` with `useLocalStorage`.
  Stored data is validated before it becomes the reducer's initial state.
- **`useRefetchWeather`** (`src/hooks/useRefetchWeather.ts`): per-location refetch driven by `useEffect`
  with `AbortController` cleanup.
- **`SavedLocations`**: list of saved cities with Refetch and Remove buttons and per-item loading and error
  states.
- **`WeatherResult`**: weather card with a "Save location" button, disabled once the city is saved.
- **`ErrorBoundary`** (class component) with a fallback UI and a "Try again" button, and **`ErrorTrigger`**,
  a test button that throws during render. The caught error is logged with `console.error`.
- Small refactors: weather helpers moved to `src/utils/weather.ts`, a `StatusMessage` component, and a
  `createSavedLocation` helper.

### 3. Decisions

#### Decision 9: Refetch runs in `useEffect` inside each list item

Each saved location owns a refetch counter. Clicking "Refetch" increments it, and the effect depends on it.
A counter of `0` means "nothing requested yet", so no request is sent on mount and the cached weather is
shown. The effect creates an `AbortController`, and its cleanup aborts the request. This prevents state
updates after a location is removed or the component unmounts, and prevents duplicate requests in React
StrictMode. The button is disabled while the status is `loading`.

#### Decision 10: Validate and sanitize data from localStorage

localStorage can contain anything (old versions, manual edits, corrupted JSON). Stored data is checked with
a type guard before use, and an invalid value falls back to an empty list instead of crashing the app. A
location saved with status `loading` is restored as `idle`, because the request that was in flight when the
page closed will never finish.

#### Decision 11: Where the Error Boundary is placed

The boundary wraps the search, results and saved locations, but not the page heading. If a child component
crashes during render, the rest of the page stays visible and the user gets a clear message and a "Try
again" button instead of a blank screen. The search state and the saved locations live in `App`, above the
boundary, so they are not lost when the boundary resets.

The test button throws during render on purpose: an error boundary only catches errors from rendering,
lifecycle methods and constructors of its children, not errors thrown inside event handlers.

#### Decision 12: Testing approach for this session

- Component tests check what the user sees and does (text, roles, buttons), not internal state.
- `SavedLocations` is tested together with the real reducer, so tests verify the visible result of a
  refetch, not only the dispatched actions.
- The reducer, `useLocalStorage` and `useSavedLocations` are tested separately for state transitions,
  storage fallbacks and validation.
- Effect behavior is tested explicitly: abort on removal and unmount, no late state updates, and a single
  request per click in StrictMode.
- All network calls are mocked, and no real requests are made.

#### Decision 13: Keep functions small

The project's Oxlint configuration limits the length of a function. Instead of disabling the rule, the code
was split into small units: `useRefetchWeather`, `StatusMessage`, `WeatherResult` and
`createSavedLocation`. Tests are grouped into smaller `describe` blocks for the same reason.

### 4. Verification

- `pnpm lint` — 0 warnings, 0 errors.
- `pnpm format` and `tsc --noEmit` — clean.
- `pnpm build` — passed.
- `pnpm coverage` — 155 tests passing; coverage about 98.5% statements, 97.5% branches, 100% functions and
  99.5% lines (requirement: at least 80% statements and 50% for the rest).
- Manual check: search, select a city, save, reload the page, refetch, remove, and trigger the test error
  followed by "Try again".

### 5. Concepts used

- Error Boundaries (`getDerivedStateFromError`, `componentDidCatch`) and why they must be class components.
- Cleaning up effects with `AbortController` and the double effect run in React StrictMode.
- Type guards for validating untrusted data from `localStorage`.
- Testing hooks with `renderHook` and effects with controlled (deferred) promises.

### 6. Next steps

- Final check of the whole repository and the Pull Request description.
