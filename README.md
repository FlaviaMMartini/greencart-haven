# GreenCart Haven

A production-grade Micro Frontend e-commerce application built with Module Federation, React 18, Redux Toolkit, and TanStack Query.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   BROWSER                        │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │         SHELL (Host) :3000              │   │
│  │  ┌──────────────────────────────────┐   │   │
│  │  │  Redux Store (Provider)          │   │   │
│  │  │  TanStack QueryClient (Provider) │   │   │
│  │  └──────────────────────────────────┘   │   │
│  │                                          │   │
│  │  ┌────────────┐  exposes: cartSlice     │   │
│  │  │   HEADER   │◄── consumes: shell/*    │   │
│  │  │   :3001    │    (cart badge, modal)  │   │
│  │  └────────────┘                          │   │
│  │                                          │   │
│  │  ┌────────────┐                          │   │
│  │  │   CARDS    │◄── consumes: shell/*    │   │
│  │  │   :3003    │    (addToCart dispatch) │   │
│  │  └────────────┘                          │   │
│  │                                          │   │
│  │  ┌────────────┐                          │   │
│  │  │   FOOTER   │  (standalone)            │   │
│  │  │   :3002    │                          │   │
│  │  └────────────┘                          │   │
│  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘

Module Federation shared singletons:
  react · react-dom · @reduxjs/toolkit · react-redux
  @tanstack/react-query · axios
```

---

## Prerequisites

- **Node.js** 18+
- **pnpm** 8+

Install pnpm if needed:
```bash
npm install -g pnpm@8
```

---

## Installation

```bash
git clone <repo-url>
cd greencart-haven
pnpm install
```

---

## Running in Development

Start all services in parallel (shell + 3 remotes):

```bash
pnpm start
```

Or start individually:

```bash
pnpm --filter @greencart/shell start    # http://localhost:3000
pnpm --filter @greencart/header start   # http://localhost:3001
pnpm --filter @greencart/footer start   # http://localhost:3002
pnpm --filter @greencart/cards start    # http://localhost:3003
```

> The shell at `:3000` is the main entry point. All remotes must be running for the full experience.

---

## Build (Production)

```bash
pnpm build
```

Each package outputs to `packages/<name>/dist/`.

---

## Tests

```bash
pnpm test                  # run all tests
pnpm test -- --coverage    # with coverage report (≥80% threshold)
```

Run a single package:

```bash
pnpm --filter @greencart/shell test
pnpm --filter @greencart/cards test
```

---

## Service Ports

| Service | URL                    | Role        |
|---------|------------------------|-------------|
| Shell   | http://localhost:3000  | Host / Main |
| Header  | http://localhost:3001  | Remote MF   |
| Footer  | http://localhost:3002  | Remote MF   |
| Cards   | http://localhost:3003  | Remote MF   |
| API     | https://dummyjson.com  | External    |

---

## Project Structure

```
greencart-haven/
├── packages/
│   ├── shell/              # Host app — Redux Provider, layout
│   │   └── src/
│   │       ├── App.tsx           # Lazy-loads all remotes
│   │       ├── ErrorBoundary.tsx # Per-remote error boundaries
│   │       ├── bootstrap.tsx     # Async MF entry
│   │       └── store/
│   │           ├── index.ts      # configureStore
│   │           ├── cartSlice.ts  # Cart state + selectors
│   │           └── hooks.ts      # Typed dispatch/selector
│   │
│   ├── header/             # Remote — Header + CartModal
│   │   └── src/
│   │       ├── Header.tsx        # Nav, cart button, hamburger
│   │       └── CartModal.tsx     # Slide-in cart drawer
│   │
│   ├── footer/             # Remote — Footer (standalone)
│   │   └── src/
│   │       └── Footer.tsx        # 4-column responsive grid
│   │
│   └── cards/              # Remote — Product listing
│       └── src/
│           ├── Cards.tsx         # Root with category filter
│           ├── ProductCard.tsx   # Card with addToCart
│           ├── ProductGrid.tsx   # Infinite scroll grid
│           ├── CategoryFilter.tsx
│           ├── hooks/
│           │   ├── useProducts.ts  # useInfiniteQuery
│           │   └── useCart.ts      # useQuery
│           └── types/
│               └── index.ts      # Product, Cart types
│
├── pnpm-workspace.yaml
├── package.json            # Root scripts
└── tsconfig.json           # Base TS config
```

---

## Technical Decisions

### Module Federation (Webpack 5)
Each package is an independent deployable unit. The shell acts as the host and consumes `header`, `footer`, and `cards` remotes at runtime. All heavy dependencies (`react`, `react-dom`, `@reduxjs/toolkit`, `react-redux`, `@tanstack/react-query`, `axios`) are marked as **singletons** in the shared config, ensuring a single instance runs across all remotes — critical for Redux store sharing.

### Redux Toolkit — Shared Store
The shell configures the Redux store and exposes it via Module Federation (`./store`, `./cartSlice`, `./hooks`). Remotes consume the cart actions and selectors through the shared `react-redux` singleton, meaning they dispatch to the same store instance without any prop drilling or custom events.

### TanStack Query — Data Fetching
Used with `useInfiniteQuery` for paginated product listing (infinite scroll). `staleTime: 5 * 60 * 1000` avoids redundant API calls within a 5-minute window. The `QueryClient` lives in the shell's bootstrap and is shared as a singleton.

### React.lazy + Suspense + ErrorBoundary
Each remote is loaded with `React.lazy`, wrapped in `<Suspense>` (loading spinner) and `<ErrorBoundary>` (fallback UI). If a remote fails to load (network error, remote down), the rest of the page continues to function.

### Tailwind CSS + Design Tokens
`tailwind.config.js` in each package extends Tailwind's theme with exact color values, font sizes, border radii, and breakpoints extracted from the Figma file. This guarantees pixel-perfect fidelity to the design.

### TypeScript strict mode
All packages use `strict: true`. Remote module types are declared in `remote-types.d.ts` files within each consumer package.

---

## Figma MCP

Design tokens were extracted from the official Figma community file using the **Figma MCP (Model Context Protocol)** integration:

- **File**: Green Cart Haven Website Landing Page Design
- **Method**: `get_design_context` on nodes `1:3` (TopBar), `34:265` (Footer), `32:42` (ProductCard)
- **Output**: [`packages/shell/src/design-tokens.json`](packages/shell/src/design-tokens.json)

The `design-tokens.json` contains:
- Exact hex colors (`primary: #0b6434`, `secondary: #FAB528`, `accent: #F95B3B`, …)
- Font family (`Montserrat`) and sizes for each text role
- Component specs (header height, card dimensions, button sizing)
- Responsive breakpoints (`sm: 576px`, `md: 768px`, `lg: 1200px`, `xl: 1440px`)

These values flow directly into `tailwind.config.js` in each package, ensuring the implementation is derived from — and traceable to — the Figma source of truth.

---

## Environment Variables

Copy `.env` to `.env.local` for local overrides:

```env
REACT_APP_API_BASE_URL=https://dummyjson.com
REACT_APP_SHELL_PORT=3000
REACT_APP_HEADER_PORT=3001
REACT_APP_FOOTER_PORT=3002
REACT_APP_CARDS_PORT=3003
```
