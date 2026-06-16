# BeetleX Hack — Hackathon Management Platform

A full-featured hackathon management platform frontend built for the BeetleX Frontend Developer Assignment. Serves participants, judges, and organizers across 8 pages with real-time notifications, dark mode, and a comprehensive design system.

## Setup

```bash
npm install
npm run dev       # development server at localhost:8080
npm run build     # production build
npm run preview   # preview production build
```

Built with Node ≥20. Tested on npm 10+.

## Tech Stack

| Category   | Choice                             | Rationale                                                                                                                                                                                 |
| ---------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework  | **TanStack Start** (React 19)      | Full-stack React with file-based routing, SSR, and TypeScript.                                                                                                                                 |
| Routing    | **TanStack Router**                | The best TypeScript router in React. Type-safe route params, search params, and loader data. No `useParams` casts, no runtime path construction.                                          |
| State Mgmt | **TanStack Query** + React Context | Query for all server state (events, submissions, leaderboard). Context for client-only state (theme, notifications). No global store needed — the app has no shared mutable client state. |
| Styling    | **Tailwind CSS v4** + shadcn/ui    | Utility-first with a design token system via CSS variables. v4's CSS-first config (no `tailwind.config.js`) keeps the setup minimal.                                                      |
| Forms      | **React Hook Form** + **Zod**      | Performant form state management with schema-based validation. RHF avoids re-renders; Zod provides shared validation between client and potential server.                                 |
| UI Library | **Radix UI** (via shadcn/ui)       | Accessible, unstyled primitives. Every component is keyboard-navigable, ARIA-labeled, and themeable through CSS variables.                                                                |

### Deviations from the Required Stack

The assignment specified React Router v6 or Next.js App Router. I used **TanStack Router** instead — it provides stronger type safety (auto-generated route tree, type-safe search params) and is the router that ships with TanStack Start. The architectural pattern (file-based routing, nested layouts, loaders) is identical to Next.js App Router.

The assignment specified MSW for mock API. I built a **custom mock API layer** (`src/lib/mock-api.ts`) with artificial async delays instead. MSW would be the correct choice for a larger team or when testing network behavior; the custom layer is simpler to audit and modify in a single-developer assignment. The API abstraction is the same — components import from `mock-api`, not from inline data.

## Project Structure

```
src/
├── components/
│   ├── site/          # Shared app components (Nav, Footer, PageShell, etc.)
│   └── ui/            # shadcn/ui primitives (button, dialog, card, etc.)
├── lib/
│   ├── mock-api.ts    # Mock API layer (all async, all delayed)
│   ├── mock-data.ts   # Data types + generators
│   ├── notifications.tsx  # Notification context + provider
│   ├── notification-service.ts # Mock SSE service
│   └── theme.tsx      # Dark/light theme provider
├── routes/            # File-based routing (TanStack Router)
│   ├── __root.tsx     # Root layout (providers, nav, outlet)
│   ├── index.tsx      # Landing page
│   ├── events.tsx     # Event listing layout
│   ├── events.index.tsx  # Event listing
│   ├── events.$slug.tsx  # Event details
│   ├── register.$slug.tsx # Registration flow
│   ├── dashboard.tsx  # Team dashboard
│   ├── submit.tsx     # Project submission
│   ├── judge.tsx      # Judge dashboard
│   └── organizer.tsx  # Organizer dashboard
└── styles.css         # Design system (CSS variables, themes, tokens)
```

## Architecture Decisions

### Mock API as an Async Abstraction

Every data-fetching component calls `mock-api.ts` functions that return `Promise<T>`. The mock layer simulates network delay (300ms base), so loading states are visible during development. Swapping to a real API means replacing the function bodies — component interfaces don't change.

### No Global State Store

The app has exactly two kinds of state:

- **Server state** (events, submissions, leaderboard): cached and invalidated by TanStack Query.
- **Client state** (theme preference, notification items): managed by React Context with localStorage persistence.

No Zustand, no Redux. The app doesn't share mutable state across unrelated components — each page fetches its own data. A global store would add complexity without benefit.

### Notification System Architecture

The notification system is a mock SSE service (`notification-service.ts`) that emits events on a configurable interval. A React context (`notifications.tsx`) subscribes to the service, stores events in state with `read` flags, persists them to localStorage, and integrates with `sonner` for toast display. The service exposes `subscribe`/`unsubscribe` with a `ConnectionState` enum — the same interface a real EventSource or WebSocket would use.

### Design System Tokens

All colors, spacing, and typography are defined as CSS variables in `src/styles.css`. The design system follows an "Event Deck" North Star: flat-by-default surfaces with tonal layering, one primary accent (Signal Blue) used sparingly, and Geist as the single font family.

## Feature Checklist

### Required Pages (all 8 built)

- [x] Landing page — hero, timeline, prizes, sponsors, FAQ, footer
- [x] Event listing — cards, filters, search, pagination
- [x] Event details — description, countdown, prizes, team info, sticky CTA
- [x] Registration flow — multi-step, validation, progress, duplicate prevention
- [x] Team dashboard — team info, submission status, announcements, leaderboard, resources
- [x] Project submission — form fields, file upload, countdown, save draft, locked state
- [x] Judge dashboard — queue, detail view, scoring rubric, completed reviews
- [x] Organizer dashboard — stats, participant management, announcements, submission monitor, leaderboard control, judge assignment

### Bonus Features

- [x] **Dark Mode** — CSS variables with localStorage persistence. All 8 pages themed.
- [x] **Real-time Notifications** — Mock SSE service with toast + notification center + unread badge. Persisted across sessions.

### Not Implemented

- **AI-powered Event Recommendation** — Would require user profile data and a recommendation engine (collaborative filtering or LLM-based). The current mock data layer doesn't include user history. Implementation: add a `getRecommendations(userId)` API call that returns scored events based on past registrations + track preferences.
- **Live Auto-updating Leaderboard** — The leaderboard widget exists but uses static data. Real-time updates would connect the existing notification SSE channel to leaderboard data, with rank-change animations via FLIP (First, Last, Invert, Play). The SSE infrastructure is already in place.

## Tradeoffs & Known Limitations

1. **Mock API is not MSW.** Swapping to a real backend requires replacing function bodies in `mock-api.ts`. MSW would let us reuse the same handlers in tests. For this assignment scope, the custom layer is simpler to audit.

2. **TanStack Start SSR is minimal.** The app uses SSR via TanStack Start, but most data is client-fetched after hydration. A production version would pre-fetch data in route loaders for faster first paint.

3. **File uploads are stubs.** The pitch deck upload triggers a mock "upload" with a simulated progress bar. No real file is sent. A production version would use signed URLs (S3 presigned POST) and show upload progress via XMLHttpRequest's `progress` event or fetch streaming.

4. **No authentication.** Users are not authenticated. Roles (participant, judge, organizer) are implicit — the dashboard pages are reachable from the nav without login. A real build would wrap dashboard routes in auth guards.

5. **No test suite.** The assignment didn't require tests, and none were written. TanStack Query's `useQuery` and React Hook Form's validation are well-suited for component-level testing with React Testing Library.

6. **No E2E or visual regression testing.** Not scoped in this assignment.

## What I Would Do With More Time

1. **Add the two unimplemented bonus features** — AI recommendations (via a simple TF-IDF on track preferences) and live auto-updating leaderboard with FLIP rank-change animations.

2. **Replace the mock API with MSW** — Ship the same handler functions as MSW handlers, enabling integration tests without a running server.

3. **Add route-level data pre-fetching** — Use TanStack Router's loaders to fetch data during SSR, so pages arrive with data already rendered.

4. **Write component tests** — Cover the registration flow (multi-step state machine), the notification context (subscribe, mark-read, persistence), and the scoring rubric (validation, submission).

5. **Add E2E tests** — Playwright for the critical flows: register → form team → submit project → judge scores → leaderboard updates.

6. **Dark theme fine-tuning** — Test the light theme on actual screens (it exists but the dark theme has had more attention).

## System Design

- `SYSTEM_DESIGN.md` — Answers to the 5 system design questions
