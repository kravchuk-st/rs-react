# Decision log — Mini-shop (Task 3)

## Decisions

### 1. State library: Redux Toolkit

- **Choice:** Redux Toolkit with `cart` and `products` slices and typed hooks (`src/hooks/redux.ts`).
- **Alternatives considered:** Zustand (less code, no predefined structure).
- **Why:** I want to learn Redux Toolkit and understand how it works.
- **Trade-off accepted:** more setup and boilerplate than Zustand.

### 2. Product data: local `products.json`

- **Alternatives considered:** FakeStore API.
- **Why:** to focus on Redux first.
- **Trade-off accepted:** there are no real loading or error states.

### 3. Cart shape

- **Choice:** a cart item is a copy of the product plus `quantity`; totals are calculated, not stored.
- **Alternatives considered:** storing only the product `id` and quantity.
- **Why:** product descriptions do not change in this training project, and calculating the totals is easy and fast.
- **Trade-off accepted:** in a real shop a copied price could become outdated.

### 4. Cart persistence

- The cart is loaded through `preloadedState` and saved with `store.subscribe` to `localStorage`, so the user does not lose it after a reload. Invalid saved data falls back to an empty cart. The selected theme is saved too.

### 5. Context vs store

- **Theme is in Context** because it changes rarely. A new Context value re-renders every component that reads it, which is not a problem for a theme.
- **Cart is in Redux** because it changes often, and `useSelector` re-renders a component only when its selected value changes.

### 6. Routing: React Router

- `/` shows the products, `/cart` shows the cart; the header shows the item count and total price on both.
- **Why:** it is closer to a real project and does not overload one page with information.
- `vercel.json` rewrites all paths to `index.html`, so reloading `/cart` does not return 404.

### 7. Tests

- **Unit (Vitest + RTL):** cart slice, cart storage, `Cart` component, theme context, app smoke test.
- **E2E (Playwright):** add to cart, change quantity, cart persists across navigation and reload, theme toggle. Tests run against the production build.

### 8. Deployment

- **Live URL:** https://rs-react-git-state-managementkravchuk-st-qantyts-projects.vercel.app/

## AI usage

- I developed the application with an AI assistant, step by step.
- The assistant wrote the unit and E2E tests and a significant part of the code (theme context, routing, component skeletons and styles).
- The assistant helped find the CI failure caused by the `@parcel/watcher` build script.

## Sessions

- **24–25 December:** Redux Toolkit setup, slices, product list, cart, styles, `localStorage`, unit tests, CI fixes.
- **28 December:** theme through Context, React Router, cart summary in the header, E2E tests, deployment check.
