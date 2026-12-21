# Decision log — Character Catalog (Task 2)

## Decisions

### 1. Router: React Router (v8), data mode

- **Choice:** React Router with `createBrowserRouter` + `RouterProvider` (data mode), routes declared as a plain `RouteObject[]` in `src/routes.tsx`.
- **Alternatives considered:** TanStack Router (type-safe routes and `validateSearch` for search params, steeper setup); React Router declarative mode (`BrowserRouter` + `<Routes>`).
- **Why:** the course theory module is built around React Router, its `useSearchParams` / `Outlet` / `NavLink` API covers every requirement of this task, and route objects can be reused unchanged in tests via `createMemoryRouter`. Data mode keeps the route tree as data and leaves room to move fetching into `loader`s later, without rewriting the router setup.
- **Trade-off accepted:** search params are not type-checked by the router; they are validated by hand (`parsePage` in `src/lib/page.ts`).

### 2. URL schema

- `/characters?page=2&search=rick` — the list; `page` is **always** present (`?page=1` by default).
- `/characters/:id?page=2&search=rick` — the list with details rendered beside it through `<Outlet />`.
- **Why:** page and search describe the _list_ state, so they live in the query string and survive opening and closing details; the selected item is a resource, so it is a path param. Every state is a shareable link and works with Back / Forward.
- Changing the search or the page closes the open details (the selected item may not exist on the new page). A new search resets the page to 1. Closing details keeps page and search.
- Invalid values (`?page=abc`, `0`, `-3`, missing) are normalized to `?page=1` with `<Navigate replace>`, so Back does not return to the invalid URL. A page past the end shows "No characters found" with a link to the first page. An unknown character id shows "Character not found."

### 3. URL is the single source of truth

- Page and search are read from `useSearchParams` and are **not** copied into `useState`. The only local state is the draft text in the search input; it is re-initialized from the URL with `key={search}` when the URL changes (Back / Forward).

### 4. Data loading

- Plain `fetch` in a small `useRequest` hook (`src/hooks`), not route loaders. The response is tied to the identity of the loader that produced it, and the previous request is aborted with `AbortController` on cleanup, so a stale response can never replace a newer page (covered by a unit test).
- API payloads are typed as `unknown` and validated by type guards (`src/api/characters.ts`): no `any`, no `@ts-ignore`, no `as` assertions.
- This choice is deliberately small so it can be replaced by a query library in a later task.

### 5. E2E scope and structure (Playwright)

- **Flows:** landing redirect; pagination with Back / Forward; first / last page edges; invalid `?page=` replaced without a history entry; open and close details; reload of a nested URL; unknown character; search resets the page; empty search; About navigation; 404 and the link back.
- **Structure:** inline scenarios in `e2e/catalog.spec.ts` plus one helper (`e2e/mockApi.ts`). A page object was not worth it for a single spec file; it can be introduced when specs grow.
- **Network:** the API is mocked with `page.route`, so runs are fast, offline-capable and not flaky. Locators are role / label based (`getByRole`), with no fixed `waitForTimeout`. Tests run against the production build (`pnpm build && pnpm preview`) as configured in `playwright.config.ts`.

### 6. Unit tests (Vitest + RTL)

- Router-dependent code is tested through `createMemoryRouter(routes, { initialEntries })`; `fetch` is stubbed with an in-memory copy of the API (`src/test/mockApi.ts`). Coverage is above the required thresholds (statements ≥ 80%).

### 7. Deployment

- SPA fallback to `index.html` is configured for Netlify (`public/_redirects`) and Vercel (`vercel.json`), so direct visits to nested URLs and page reloads do not return 404.
- **Live URL:** https://rs-react-roan.vercel.app

## AI usage

- The application was developed with the assistance of an AI assistant (Claude), following a step-by-step approach: implementing the API layer and data hook, setting up routing and layout, building a list with pagination and search, implementing details pages using Outlet, and adding About and 404 pages.
- Unit tests and Playwright-based E2E tests were also written by the assistant.
- No sensitive data was shared with the assistant.

## Sessions

- **Session 1 — setup and implementation:** added `react-router`; API layer and hooks; layout, list, pagination, search, details through `Outlet`, About, 404 and error pages; styles.
- **Session 2 — tests and checks:** unit tests (Vitest + RTL), Playwright E2E, lint / format / coverage / build verified.
