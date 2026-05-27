# GreenCart Haven

Micro Frontend e-commerce application built with **Module Federation** (Webpack 5), **React 18**, **Redux Toolkit**, and **TanStack Query**.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    BROWSER                          │
│                                                     │
│  ┌───────────────────────────────────────────────┐  │
│  │           SHELL (Host)  :3000                 │  │
│  │                                               │  │
│  │  Redux Store ──────────────────────────────┐  │  │
│  │  (cartSlice exposed via MF)                │  │  │
│  │                                            │  │  │
│  │  ┌──────────────┐   consumes: shell/store  │  │  │
│  │  │  HEADER :3001│◄──────────────────────   │  │  │
│  │  │  + CartModal │   cart badge + modal     │  │  │
│  │  └──────────────┘                          │  │  │
│  │                                            │  │  │
│  │  ┌──────────────┐   consumes: shell/store  │  │  │
│  │  │  CARDS  :3003│◄──────────────────────   │  │  │
│  │  │  ProductGrid │   addToCart dispatch     │  │  │
│  │  │  CategoryFil │                          │  │  │
│  │  └──────────────┘                          │  │  │
│  │                                            │  │  │
│  │  ┌──────────────┐                          │  │  │
│  │  │  FOOTER :3002│   (standalone)           │  │  │
│  │  └──────────────┘                          │  │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘

Shared singletons (Module Federation):
  react · react-dom · @reduxjs/toolkit · react-redux
  @tanstack/react-query · axios
```

---

## Tech Stack

| Concern | Library |
|---------|---------|
| Micro Frontend | Webpack 5 Module Federation |
| UI | React 18 + TypeScript (strict) |
| State | Redux Toolkit + react-redux |
| Data Fetching | TanStack Query v5 + axios |
| Styling | Tailwind CSS (tokens from Figma) |
| Tests | Jest + React Testing Library |
| Monorepo | pnpm workspaces |

---

## Prerequisites

- **Node.js** 18+
- **pnpm** 8+

```bash
npm install -g pnpm@8
```

---

## Installation

```bash
git clone https://github.com/<your-username>/greencart-haven.git
cd greencart-haven
cp .env.example .env   # edit if needed (default values work out of the box)
pnpm install
```

---

## Running in Development

Start all 4 services in parallel:

```bash
pnpm start
```

Open **http://localhost:3000** — the shell loads all remotes automatically.

| Service | URL | Role |
|---------|-----|------|
| Shell | http://localhost:3000 | Host / entry point |
| Header | http://localhost:3001 | Remote — nav + cart modal |
| Footer | http://localhost:3002 | Remote — site footer |
| Cards | http://localhost:3003 | Remote — product grid |

> All 4 services must be running simultaneously. The shell at `:3000` orchestrates the others.

---

## Build (Production)

```bash
pnpm build
```

Each package outputs to `packages/<name>/dist/`. Bundles include:
- `remoteEntry.js` — Module Federation manifest for each remote
- Vendor chunks (React, Redux, etc.) split for caching
- CSS extracted per bundle

---

## Tests

```bash
pnpm test          # all packages, no coverage
pnpm test -- --coverage   # with coverage report
```

| Suite | Tests |
|-------|-------|
| `cartSlice` (shell) | 10 |
| `Header` + `CartModal` | 7 |
| `Footer` | 7 |
| `ProductCard` + `useProducts` | 13 |
| **Total** | **37** |

---

## Features

### Product Listing
- Infinite scroll via `IntersectionObserver` + `useInfiniteQuery`
- Category filter (`/products/category-list`)
- Skeleton loading states
- Star rating display

### Cart (API + Redux)
- On load: `GET /carts/1` seeds the Redux store with the user's existing cart
- "Add to Cart" dispatches across the MF boundary to the shell's Redux store
- Cart modal (Header remote) shows live item list, quantities, remove button, total
- State shared via MF singleton pattern — no prop drilling, no events

### Responsive Design
- Header: hamburger menu on mobile, full nav on tablet+
- Product grid: 1 → 2 → 3 → 4 columns (576px / 768px / 1200px breakpoints)
- Footer: 1 → 2 → 4 columns
- All breakpoints from Figma design tokens

### Accessibility
- `role="dialog"` + `aria-modal="true"` on CartModal
- `aria-label` on all interactive elements
- `aria-pressed` on category filter chips
- Semantic HTML: `<header>`, `<nav>`, `<main>`, `<footer>`, `<article>`
- Keyboard: Escape closes the cart modal

---

## Project Structure

```
greencart-haven/
├── packages/
│   ├── shell/              # Host — Redux store, layout, CartLoader
│   │   └── src/
│   │       ├── App.tsx           # Lazy-loads Header, Footer, Cards
│   │       ├── CartLoader.tsx    # Seeds store from GET /carts/1
│   │       ├── ErrorBoundary.tsx # Per-remote fallback UI
│   │       └── store/
│   │           ├── cartSlice.ts  # addToCart, removeFromCart, clearCart
│   │           ├── index.ts      # configureStore
│   │           └── hooks.ts      # useAppDispatch, useAppSelector
│   │
│   ├── header/             # Remote :3001
│   │   └── src/
│   │       ├── Header.tsx        # Nav, cart badge (Redux), hamburger
│   │       └── CartModal.tsx     # Slide-in drawer, item list, remove
│   │
│   ├── footer/             # Remote :3002
│   │   └── src/
│   │       └── Footer.tsx        # 4-section responsive grid
│   │
│   └── cards/              # Remote :3003
│       └── src/
│           ├── Cards.tsx         # Root with category filter
│           ├── ProductCard.tsx   # Card, rating, "Add to Cart"
│           ├── ProductGrid.tsx   # Infinite scroll grid
│           ├── CategoryFilter.tsx
│           └── hooks/
│               ├── useProducts.ts  # useInfiniteQuery + useCategories
│               └── useCart.ts      # useQuery /carts/1
│
├── .env                    # Environment variables (public values only)
├── .env.example            # Template for contributors
├── pnpm-workspace.yaml
├── package.json            # Root scripts: start, build, test
└── tsconfig.json           # Base TypeScript config (strict: true)
```

---

## Technical Decisions

### Module Federation — Store Sharing
The shell exposes `./store`, `./hooks`, and `./cartSlice` as federated modules. Header and Cards import these at runtime. Because `react-redux` is a **singleton** in the MF shared config, all remotes use the same Redux store instance without any custom event bus or prop drilling.

### Cart API Integration
`CartLoader` (shell component) fetches `GET /carts/1` on mount via TanStack Query and dispatches `addToCart` for each product. This fulfills the cart API requirement while keeping the shell as the single source of truth for state.

### CSS per Remote
Each remote's component file imports its own CSS (`import './header.css'`). This ensures styles are bundled with the remote module and injected when the remote is loaded — not just in standalone mode.

### TypeScript Strict Mode
`strict: true` across all packages. Remote module types are declared in `remote-types.d.ts` files so TypeScript knows the shape of cross-boundary imports.

### Testing Strategy
- **Shell**: pure reducer unit tests (no DOM)
- **Header**: RTL with a real Redux store; `moduleNameMapper` redirects `shell/*` imports to local mocks
- **Cards**: RTL for `ProductCard`; `@testing-library/react` + `useInfiniteQuery` mocks for hooks
- **Footer**: RTL structural tests

---

## Design Tokens (Figma MCP)

Tokens extracted from the [GreenCart Haven Figma file](https://www.figma.com/community/file/1322143172205405825) via Figma MCP and saved to [`packages/shell/src/design-tokens.json`](packages/shell/src/design-tokens.json):

| Token | Value |
|-------|-------|
| Primary | `#0b6434` |
| Secondary | `#FAB528` |
| Accent | `#F95B3B` |
| Background Footer | `#c6ead7` |
| Font | Montserrat |
| Card border radius | `5px` |
| Header height | `80px` |

These values are extended in each package's `tailwind.config.js`.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `REACT_APP_API_BASE_URL` | `https://dummyjson.com` | DummyJSON base URL |
| `REACT_APP_SHELL_PORT` | `3000` | Shell dev server port |
| `REACT_APP_HEADER_PORT` | `3001` | Header remote port |
| `REACT_APP_FOOTER_PORT` | `3002` | Footer remote port |
| `REACT_APP_CARDS_PORT` | `3003` | Cards remote port |
