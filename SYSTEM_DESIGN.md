# System Design — BeetleX Hackathon Platform

## Q1: Real-Time Leaderboard

**Design a leaderboard that updates in real time as judges submit scores. The leaderboard is visible to all participants simultaneously. Assume up to 5,000 concurrent viewers during the final judging hour.**

### Data Transport Layer: SSE (Server-Sent Events)

**Why SSE over WebSocket or polling:**

| Approach  | Pros                                                                                                 | Cons                                                                                                                                                                          | Verdict |
| --------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Polling   | Simple to implement                                                                                  | 5,000 clients × 3s interval = 1,666 req/s on the API. Excessive. Even with `If-Modified-Since`, the HTTP overhead adds up.                                                    | ❌      |
| WebSocket | Full duplex, lowest latency                                                                          | Overkill for leaderboard (client never sends data). Requires a WebSocket server (additional infrastructure). Connection management is more complex (reconnect, backpressure). | ❌      |
| SSE       | Simplex from server to client, native browser API (`EventSource`), auto-reconnect, works over HTTP/2 | No built-in binary support, limited to 6 connections per domain in HTTP/1.1 (HTTP/2 removes this).                                                                            | ✅      |

**SSE wins because:** The leaderboard is a one-way data flow (server → client). SSE is natively supported in every browser, handles reconnection automatically, and runs over standard HTTP — no extra server infrastructure. With HTTP/2 multiplexing, 5,000 concurrent SSE connections are well within a single server's capacity.

**Transport architecture:**

```
Judge submits score
        ↓
API Gateway → Score Ingestion Service → Leaderboard Service
                                              ↓
                                     SSE Broadcast Channel
                                         (e.g., Redis Pub/Sub)
                                              ↓
                                     Event Bus / CDN
                                     (e.g., Cloudflare Durable Objects + SSE)
                                              ↓
                                   5,000 client EventSource connections
```

Each frontend client opens one SSE connection:

```typescript
const source = new EventSource("/api/events/beetlex-2026/leaderboard/stream");

source.addEventListener("score-update", (event) => {
  const update = JSON.parse(event.data);
  // update = { teamId, teamName, newScore, rank, delta, timestamp }
  leaderboardStore.applyUpdate(update);
});
```

### Handling Out-of-Order Score Updates

Assumption: the score ingestion service processes judges' submissions in a FIFO queue. However, network partitions or retries could cause updates to arrive at the SSE broadcaster out of order.

**Strategy: monotonic event IDs with client-side ordering.**

1. Each score update carries a monotonically increasing `eventId` (server-generated) and a `timestamp` (server-clock).
2. The client maintains a `lastEventId` counter. Any event with `eventId ≤ lastEventId` is dropped.
3. If an event arrives with a gap (`eventId > lastEventId + 1`), the client logs a warning but accepts it — the missed event will be a minority case and the next full-refresh (see graceful degradation) will correct it.

```typescript
let lastEventId = 0;

function applyUpdate(update: LeaderboardUpdate) {
  if (update.eventId <= lastEventId) return; // duplicate or out of order
  lastEventId = update.eventId;
  // apply to local state
}
```

Additionally, the server assigns `eventId` from a Redis atomic counter (`INCR`), ensuring global ordering even across multiple server instances.

### Frontend State Update Strategy to Avoid Excessive Re-renders

**Problem:** 5,000 clients all receiving updates every few seconds. A naive "replace the entire leaderboard array on every update" would cause 5,000 re-renders of every row per update.

**Strategy: immutable update patches with stable identities + virtualization.**

1. **Patch-based updates.** The SSE event carries only the changed row(s), not the full leaderboard. The client applies the diff to local state:

```typescript
// React state
const [entries, setEntries] = useState<LeaderboardEntry[]>([]);

function handleScoreUpdate(update: ScoreUpdate) {
  setEntries((prev) => {
    // Find and update only the affected entry
    const idx = prev.findIndex((e) => e.teamId === update.teamId);
    if (idx === -1) return prev;

    // Create new array with only the changed element
    const next = [...prev];
    next[idx] = { ...next[idx], score: update.newScore, rank: update.newRank };
    return next;
  });
}
```

2. **React.memo on each leaderboard row.** Rows that didn't change skip re-render.

3. **Virtualize the list.** Use `react-window` or `@tanstack/react-virtual` to render only the visible rows (≈20 rows). Even if every entry updates simultaneously, only 20 DOM nodes re-render.

4. **Throttle high-frequency updates.** If 50 judges submit in a 5-second window, the SSE broadcaster buffers updates for 500ms and sends them as a batch. The client processes one batch update, not 50 individual ones. This prevents React's batching from being overwhelmed.

```typescript
// Server-side batching in the SSE broadcast service
const batchWindow = 500; // ms
let pendingUpdates: ScoreUpdate[] = [];

setInterval(() => {
  if (pendingUpdates.length > 0) {
    broadcast({ type: "batch-update", payload: pendingUpdates });
    pendingUpdates = [];
  }
}, batchWindow);
```

### Graceful Degradation When Real-Time Connection Drops

Layer 1 — Automatic reconnection: `EventSource` reconnects automatically. The browser sends the `Last-Event-ID` header, so the server can replay missed events from its event log.

Layer 2 — Fallback to polling: If the connection fails 3 consecutive times (detected via `EventSource.onerror`), the client falls back to polling every 30 seconds:

```typescript
let failedAttempts = 0;
source.onerror = () => {
  failedAttempts++;
  if (failedAttempts >= 3) {
    source.close();
    startPollingFallback();
  }
};

function startPollingFallback() {
  setInterval(async () => {
    const data = await fetch("/api/events/beetlex-2026/leaderboard");
    setEntries(data.entries);
  }, 30000);
}
```

Layer 3 — Manual refresh button: A small "Leaderboard may be out of date — refresh" banner appears when the client is in polling fallback mode. The user can also manually refresh.

Layer 4 — Full refresh on visibility change: When the user returns from a different tab (`document.visibilityState === "visible"`), the client does a full leaderboard fetch to sync any state that drifted during inactivity.

---

## Q2: 50,000 Registrations in One Day

**Design the frontend to handle 50,000 people attempting to register within 24 hours.**

### Preventing the Registration Form from Hammering the API

**Client-side controls:**

1. **Debounce the submit button.** The button enters a "submitting" state on first click. Disabled state prevents double-submits.

```typescript
function RegistrationForm() {
  const [isPending, setIsPending] = useState(false);

  const onSubmit = async (data: FormData) => {
    if (isPending) return; // no-op if already submitting
    setIsPending(true);
    try {
      await registerForEvent(data);
    } finally {
      setIsPending(false);
    }
  };
}
```

2. **Rate-limit submissions client-side.** Check that at least 2 seconds have passed since the page loaded before allowing submission. This prevents scripted submissions from the same session.

3. **CAPTCHA integration.** Add a CAPTCHA (Cloudflare Turnstile, reCAPTCHA v3, or hCaptcha) before the submit call. Turnstile is preferred — invisible, privacy-focused, and doesn't require user interaction.

4. **Idempotency key.** Generate a unique `idempotencyKey` on form load and send it with every submit request. The server deduplicates by this key.

```typescript
const [idempotencyKey] = useState(() => crypto.randomUUID());

// Sent with every registration request:
// POST /api/register { ..., idempotencyKey: "abc-123" }
// Server returns 409 if the key was already used (successful duplicate)
// Server returns 200 with existing registration data if the key matches a previous request
```

5. **Progressive submit state.** The button text changes through: "Register" → "Submitting…" → "Registered!" / "Try again". This sets clear expectations and prevents confusion if the API is slow.

### Queue or Feedback Mechanisms During High Load

**Option A: Soft queue with a waiting room pattern.**

When the API returns `429 Too Many Requests` with a `Retry-After` header or a specific error code, the frontend transitions to a "waiting room" state:

- The form is replaced with: _"We're experiencing high demand. You're in line — we'll process your registration within a few minutes. You can close this page and we'll email you when it's ready."_
- The client schedules a background poll to check registration status every 10 seconds, with exponential backoff (10s → 30s → 60s, capped at 60s).
- Once the server processes the registration, the poll returns a success response and the UI transitions to the confirmation screen.

```typescript
if (response.status === 429) {
  setView("waiting-room");
  pollRegistrationStatus(idempotencyKey);
}

async function pollRegistrationStatus(key: string, delay = 10000) {
  await sleep(delay);
  const result = await fetch(`/api/register/status?key=${key}`);
  if (result.status === 200) {
    setView("confirmed", await result.json());
  } else {
    // Still queued — poll again with backoff
    pollRegistrationStatus(key, Math.min(delay * 2, 60000));
  }
}
```

**Option B: Immediate confirmation with deferred processing.**

For a simpler UX: accept the registration optimistically (store the idempotency key and form data), show the confirmation screen immediately, and display a banner: _"Your registration is being processed. You'll receive a confirmation email within 15 minutes."_ The server processes the queue asynchronously.

**Which to choose:** Option A for the final judging hour (where load is spikiest); Option B for the general case. The frontend decides based on presence of `429` responses.

### CDN and Asset Strategy for Landing Page Speed

1. **Static HTML at the edge.** Serve the landing page HTML from the CDN (Vercel Edge, Cloudflare Pages, or similar). No server-rendered data on first load — the hero, timeline, prizes, and FAQ are all static. Dynamic data (live participant count, countdown) loads client-side after hydration.

2. **Preconnect to API origin.** Add `<link rel="preconnect" href="https://api.beetlex.io">` so the DNS + TLS handshake completes before the JS makes its first fetch.

3. **Bundle splitting.** Route-based code splitting via TanStack Router's lazy loading. The landing page loads the smallest possible JS bundle — only the hero, FAQ accordion, and countdown. Event listing, registration, and dashboards load on demand.

4. **Asset hashing + immutable cache.** All JS/CSS bundles get content-hash filenames with `Cache-Control: public, max-age=31536000, immutable`. The HTML references the latest hash, so cache invalidation is atomic.

5. **Preload critical CSS.** Inline the above-fold CSS in a `<style>` tag in the HTML head. The full Tailwind-generated stylesheet loads asynchronously via `<link rel="preload">`.

6. **Font subsetting + self-hosting.** Host Geist (variable font) on the CDN with only the latin subset. No Google Fonts network request.

### Client-Side Handling of 503 Responses

The frontend does not crash. It shows a friendly error screen with guidance:

```typescript
if (response.status === 503) {
  setView("service-unavailable");
  // {
  //   title: "We're busier than expected",
  //   body: "We're scaling up our servers. Please try again in a few minutes.",
  //   action: "Try again",
  //   retryAfter: response.headers.get("Retry-After") ?? 30
  // }
}
```

- A "Try again" button re-submits the form.
- If the form data is still in state, the user doesn't retype anything.
- If the `Retry-After` header is present, the button auto-enables after that many seconds (with a countdown: "Try again in 23s").
- The form data is also persisted to `sessionStorage` so the user can close the tab, come back, and continue where they left off.

---

## Q3: Duplicate Registration Prevention

**A participant tries to register twice — same email, different browser session. How do you prevent this from the frontend?**

### Client-Side Detection Before the API Call

1. **LocalStorage/sessionStorage check.** Before the first API call, check if `localStorage` contains a key like `registration:${eventSlug}:email`. If it matches the current form email, show a warning: _"You've already started a registration for this event with this email. Continue or start over?"_

2. **Email field debounce + check.** After the user types an email and the field loses focus (or after a 500ms debounce), send a lightweight check: `GET /api/events/:slug/check-email?email=user@example.com`. The response is `{ registered: true }` or `{ registered: false }`. If `true`, show an inline warning beneath the email field: _"This email is already registered for this event. Sign in to manage your registration."_

```typescript
const checkEmail = useDebouncedCallback(async (email: string) => {
  const result = await fetch(`/api/events/${slug}/check-email?email=${encodeURIComponent(email)}`);
  const data = await result.json();
  if (data.registered) {
    setEmailWarning("This email is already registered for this event.");
  }
}, 500);
```

### Handling the API Error Response

The frontend calls `POST /api/events/:slug/register`. The backend returns:

```
HTTP 409 Conflict
{
  "error": "DUPLICATE_REGISTRATION",
  "message": "This email is already registered for BeetleX Spring Hack 2026.",
  "existingRegistrationId": "REG-ABC-123",
  "supportContact": "team@beetlex.io"
}
```

The UI displays:

- A warning banner at the top of the form (not an inline field error — this is a whole-form state).
- The email field retains the user's input (so they can correct it if the email was mistyped).
- A link to sign in: _"Already registered? Sign in to view your dashboard."_
- The support email as a fallback: _"If you think this is an error, contact team@beetlex.io."_

```typescript
if (error === "DUPLICATE_REGISTRATION") {
  setFormError({
    type: "duplicate",
    message: `This email is already registered for this event.`,
    action: { label: "Go to dashboard", href: "/dashboard" },
  });
}
```

### Edge Case: Two Tabs Open Simultaneously Submitting the Same Form

This is the hard case. Both tabs loaded the form before either submitted, so the idempotency key is different and the localStorage check won't catch it (neither has submitted yet).

**Solution: Server-side idempotency + optimistic deduplication.**

1. Both tabs submit. The first tab's request hits the server, creates a registration, and returns `201 Created`.
2. The second tab's request hits the server. The server's duplicate detection (unique constraint on `event_id + email`) catches it and returns `409 Conflict`.
3. The second tab shows the duplicate warning described above.
4. Additionally, the first tab can broadcast its success to the other tab via `BroadcastChannel` API:

```typescript
const channel = new BroadcastChannel("registration");

// After successful registration:
channel.postMessage({ type: "REGISTERED", eventSlug, email });

// On form mount, listen for other tabs' registrations:
channel.addEventListener("message", (msg) => {
  if (msg.data.type === "REGISTERED" && msg.data.email === formEmail) {
    setFormError({ type: "duplicate", message: "You registered in another tab." });
  }
});
```

5. The server also returns the `existingRegistrationId` in the `409` so the frontend can render a helpful response ("You're already registered as REG-ABC-123") rather than a generic error.

### Data Contract: Backend → Frontend

The backend must return the following structure for the frontend to handle all duplicate scenarios:

```
// Success (first-time registration)
HTTP 201
{
  "registrationId": "REG-ABC-123",
  "teamId": "TM-XYZ-789",       // null if individual registration
  "status": "confirmed",
  "message": "Registration confirmed"
}

// Duplicate detected
HTTP 409
{
  "error": "DUPLICATE_REGISTRATION",
  "existingRegistrationId": "REG-ABC-123",
  "status": "confirmed",                     // or "pending", "cancelled"
  "teamId": "TM-XYZ-789",                    // null if individual
  "message": "This email is already registered for this event.",
  "helpUrl": "/dashboard?reg=REG-ABC-123",   // deep link to manage
  "supportEmail": "team@beetlex.io"
}

// Email check endpoint (lightweight, no auth required)
GET /api/events/:slug/check-email?email=user@example.com
HTTP 200
{
  "registered": true,       // or false
  "existingRegistrationId": "REG-ABC-123"   // only if registered: true
}
```

Key requirements:

- The frontend needs `existingRegistrationId` to show a specific, helpful message.
- The `helpUrl` field tells the frontend where to send the user (dashboard, login, etc.) without the frontend needing to guess.
- Idempotency key support: the same key always returns the same result (no duplicate creation).

---

## Q4: Notification System for Announcements

**Design the notification system for organizers to broadcast real-time announcements to all active participants.**

### Delivery Mechanism

**SSE (Server-Sent Events), same transport as the leaderboard.**

The frontend opens a single `/api/notifications/stream` SSE connection on app mount (in the root layout). This connection persists across page navigations (it lives in the React context, not in a component that unmounts).

```
Organizer composes announcement
        ↓
Organizer dashboard → POST /api/announcements
        ↓
Announcement Service
  → persists to DB
  → publishes to SSE broadcast channel
  → broadcasts to all connected clients
```

The client handles incoming notifications through a unified notification context:

```typescript
// src/lib/notification-service.ts
const source = new EventSource("/api/notifications/stream");

source.addEventListener("announcement", (event) => {
  // { id, type: "announcement", priority, title, body, timestamp }
  notificationStore.add(JSON.parse(event.data));
});
```

For delivery reliability during high load (800+ concurrent connections), the architecture could use:

- **Cloudflare Durable Objects** with SSE — each Durable Object manages a fan-out to connected clients. Scales horizontally without a dedicated pub/sub broker.
- **Redis Pub/Sub** — if using Node.js servers, each server instance subscribes to a Redis channel and broadcasts to its local SSE connections.

### Notification UI — All Three Channels

The system uses a three-layer notification UX, each serving a different purpose:

**Layer 1: Toast (sonner).** For immediate awareness. Appears in the top-right, auto-dismisses after 5 seconds (unless priority is "urgent"). Shows title + truncated body. Clicking the toast marks the notification as read and optionally navigates to relevant context.

| Priority    | Toast behavior                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `info`      | Auto-dismiss 5s. No sound.                                                                            |
| `important` | Auto-dismiss 8s. Subtle pulse animation.                                                              |
| `urgent`    | Persists until dismissed. Sound (browser Notification API). **Must be used sparingly — ≤1 per hour.** |

**Layer 2: In-app banner.** For announcements that need sustained attention (e.g., "Submission deadline extended"). A dismissible banner appears below the nav bar on all pages. Remains visible until dismissed or replaced by a newer announcement. Uses `useSessionStorage` to track dismissal state so it survives navigation but not a full session restart.

**Layer 3: Notification center.** A dropdown (bell icon in the nav) containing the full history of notifications. Items are grouped by date. Unread items have a blue dot. Supports mark-read (single and bulk), clear-all.

```
┌──────────────────────────────────────┐
│  🔔 Notifications             Mark all read │
├──────────────────────────────────────┤
│ ● Submission deadline extended!       │
│   ⏰ Deadline now 11:59 PM tomorrow   │
│   2 min ago                           │
├──────────────────────────────────────┤
│ ● New judge score received            │
│   Team Edge Cases scored 28/40        │
│   15 min ago                          │
├──────────────────────────────────────┤
│ ○ Mentor Q&A starting now             │
│   Join #mentor-qa in Discord          │
│   2 hours ago                         │
└──────────────────────────────────────┘
```

### Priority Levels

```typescript
type NotificationPriority = "info" | "important" | "urgent";
```

| Priority    | Use Cases                                                    | Visual Treatment                                                               | Sound?   | Duration                            |
| ----------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------- | ----------------------------------- |
| `info`      | Mentor Q&A, resource updates, general tips                   | Subtle toast + notification center entry                                       | No       | Toast: 5s                           |
| `important` | Score updates, leaderboard changes, schedule changes         | Pulse toast + banner + notification center                                     | Optional | Toast: 8s, Banner: until dismiss    |
| `urgent`    | Deadline changes, critical system alerts, emergency messages | Persistent toast + top banner + notification center + browser Notification API | Yes      | Until dismissed, never auto-dismiss |

The frontend renders priority visually:

- `info` — no special treatment
- `important` — amber left border on notification center items
- `urgent` — red left border + wider top banner with "URGENT" badge

### Persistence — Surviving a Page Refresh

Notifications persist to `localStorage`:

```typescript
const STORAGE_KEY = "beetlex-notifications";

function persist(items: StoredNotification[]) {
  // Keep the last 100 notifications to avoid storage quota issues
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(-100)));
}

function loadPersisted(): StoredNotification[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}
```

**Startup flow:**

1. On mount, load persisted notifications from localStorage.
2. Open the SSE connection.
3. On receiving a new notification via SSE, add it to the in-memory list and persist to localStorage.
4. If a notification from SSE already exists in localStorage (same `id`), skip the persist to avoid duplicates.

**Why localStorage and not a server fetch on reload?** Because the notification store is the client's local state — what they've read, what they've dismissed. A server fetch would give them the global notification feed, but they'd lose read/dismiss state. The server is the source of truth for the _feed_; localStorage is the source of truth for the _client's relationship to the feed_.

### Notifications Received While on a Different Tab

1. When the user is on a different tab, the SSE connection continues running (the browser does not suspend `EventSource` for background tabs). Notifications accumulate in the in-memory store and localStorage.

2. **Document title indicator.** When the app tab is not focused (`document.hidden === true`) and a new notification arrives, update the document title to show unread count:

```typescript
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    // Keep showing the count
  } else {
    // Restore original title on return
    document.title = "BeetleX Hack";
  }
});

// When a new notification arrives while hidden:
if (document.hidden) {
  document.title = `(${unread}) BeetleX Hack`;
}
```

3. **Browser Notification API.** For `urgent` priority, request `Notification` permission on first SSE connection and show a system notification when the tab is hidden:

```typescript
if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
  new Notification("BeetleX Hack", {
    body: notification.title + " — " + notification.body,
    tag: notification.id, // prevents duplicate system notifications
  });
}
```

4. **On return to tab.** When `visibilityState` changes to `visible`, do a full sync: `GET /api/notifications?since=<lastTimestamp>`. This catches any notifications that may have been missed during a connection drop while the tab was unfocused.

---

## Q5: Scaling Project Submissions in the Final Hour

**800 teams submit simultaneously between 11:30 PM and midnight. Design how the frontend handles this gracefully.**

### Optimistic UI Strategy

**The submission form uses a three-tier optimistic model:**

| State                      | UI shows                                              | API state                                                |
| -------------------------- | ----------------------------------------------------- | -------------------------------------------------------- |
| **Draft saved**            | Green checkmark: "Draft saved" + last-saved timestamp | `PUT /api/submissions/:id/draft` → `200`                 |
| **Submitted (optimistic)** | Spinning checkmark → green: "Submitted! 🎉"           | `POST /api/submissions/:id/submit` → request **pending** |
| **Submitted (confirmed)**  | Confirmed badge + registration ID                     | Server returns `201` with submission ID                  |

On hitting "Submit", the frontend immediately transitions to the "Submitted (optimistic)" state:

```typescript
async function handleSubmit() {
  // 1. Optimistic UI update
  setStatus("submitting");

  try {
    const response = await fetch("/api/submissions/submit", {
      method: "POST",
      body: formData,
    });

    if (response.ok) {
      setStatus("confirmed", await response.json());
    } else if (response.status === 503) {
      // Server is overloaded — keep optimistic state, poll for confirmation
      setStatus("submitted-pending"); // Shows "Submission received, confirming..."
      pollSubmissionStatus(draftId);
    } else {
      setStatus("error", await response.json());
    }
  } catch (err) {
    // Network error — save to IndexedDB, retry later
    await saveToLocalDraft(draftId, formData);
    setStatus("saved-locally"); // Shows "Saved on this device. Will retry..."
    scheduleRetry(draftId);
  }
}
```

The optimistic state includes a notice: _"Your submission is being processed. This may take a moment due to high traffic. Your submission is safe."_

### Retry Logic for Failed Uploads

**Upload retry strategy:**

Layer 1 — Fetch with retry: File uploads use `fetch` with a custom retry wrapper:

```typescript
async function uploadWithRetry(url: string, file: File, retries = 3): Promise<Response> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
        signal: AbortSignal.timeout(30000), // 30s per attempt
      });
      if (response.ok) return response;
      if (response.status >= 400 && response.status < 500) {
        // Client error — don't retry
        return response;
      }
      // Server error (5xx) — retry
    } catch (err) {
      if (attempt === retries) throw err;
    }
    // Exponential backoff: 1s, 2s, 4s
    await sleep(1000 * Math.pow(2, attempt - 1));
  }
}
```

- **3 retries** with exponential backoff (1s, 2s, 4s).
- **30s timeout** per attempt.
- **400-level errors** break the retry loop (no point retrying a bad request).
- **Resumable uploads** — for large pitch deck files (up to 10MB), the server can support `Content-Range` headers (TUS protocol) so a failed upload resumes from where it stopped rather than restarting. The frontend implements this with `tus-js-client` if the server supports it.

Layer 2 — Background retry after page close: If the upload fails all 3 retries and the deadline is near, save the file to IndexedDB and schedule a background retry via a service worker. The service worker can retry after the user closes the tab.

### Save Draft vs Final Submit

**Distinction in both UI and API:**

| Action           | UI                                                                                                                                        | API                                | Behavior                                                                                                            |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Save draft**   | Auto-saves every 30s + manual "Save Draft" button. Shows "Draft saved" timestamp.                                                         | `PUT /api/submissions/:id/draft`   | Data persists server-side but is not visible to judges. No deadline check. Can save after deadline (for reference). |
| **Final submit** | Explicit "Submit Project" button separate from "Save Draft". Shows confirmation dialog: "Are you sure? You cannot edit after submission." | `POST /api/submissions/:id/submit` | Deadline check (server validates). Locks the submission. Makes it visible to judges. Returns submission ID.         |

```typescript
// API contract
interface DraftResponse {
  status: "draft";
  lastSavedAt: string;
  draftId: string;
}

interface SubmitResponse {
  status: "submitted";
  submissionId: "SUB-ABC-123";
  submittedAt: string;
  isLocked: true;
}
```

The "Save Draft" button is subtly styled (ghost/outline). The "Submit Project" button is primary (Signal Blue). Draft saves auto-trigger on field blur + every 30s. Final submit requires explicit user action.

### Preventing Work Loss at 11:58 PM

This is the most critical failure scenario. The user has been working for 3 hours, it's 11:58 PM, and connectivity drops.

**Three layers of recovery:**

Layer 1 — Auto-save to IndexedDB: Every 10 seconds, the current form state (all fields + file references) is written to IndexedDB.

```typescript
// Using IndexedDB via idb-keyval or similar
async function autoSave(state: FormState) {
  await set(`submission-draft-${eventSlug}`, {
    state,
    savedAt: Date.now(),
    version: draftVersion,
  });
}
```

On page load, the form checks IndexedDB for any unsaved drafts newer than the server draft, and offers to restore: _"We found a local draft from 11:56 PM. Restore it?"_

Layer 2 — Service worker background sync: If the user hits "Submit" when offline, a service worker intercepts the failed request and queues it:

```typescript
// service-worker.ts
self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("/api/submissions/submit")) {
    event.respondWith(
      fetch(event.request).catch(() => {
        // Queue for background sync
        return new Response(JSON.stringify({ queued: true }), { status: 202 });
      }),
    );
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === "submit-submission") {
    event.waitUntil(retryQueuedSubmission());
  }
});
```

Layer 3 — Draft is always salvageable: Even if `final submit` fails, the draft was auto-saved every 10 seconds. The server stores the draft at `PUT /api/submissions/:id/draft`, and the post-deadline lock state shows: _"The deadline has passed. Your draft was saved at 11:58 PM. Contact the organizers to submit."_

### Post-Deadline UX

The moment the deadline passes, the UI transitions to a locked state:

**Before deadline:**

```
┌──────────────────────────────────────┐
│  Submit Project                       │
│                                        │
│  [Form fields...]                      │
│                                        │
│  Deadline: 11:59 PM — 2h 15m remaining │
│                                        │
│  [Save Draft]  [Submit Project]        │
└──────────────────────────────────────┘
```

**At deadline (automatic, no refresh needed):**

```
┌──────────────────────────────────────┐
│  ⛔ Submission Closed                 │
│                                        │
│  The submission deadline has passed.   │
│    Deadline was: June 20, 2026 11:59 PM│
│                                        │
│  Your submission is final.             │
│  Registration ID: REG-ABC-123          │
│  Submission ID: SUB-XYZ-456            │
│                                        │
│  [View submission summary]             │
│                                        │
│  Need help? Contact team@beetlex.io   │
└──────────────────────────────────────┘
```

**Edge case — user is mid-submit when deadline passes:**

1. The form was filled out. User clicks "Submit" at 11:59:58 PM.
2. The API call includes the form data plus a server-validated deadline check.
3. If the server accepts (clock is within grace period), `201 Created`. UI shows confirmation.
4. If the server rejects (clock is past deadline), `410 Gone` with `{ error: "DEADLINE_PASSED" }`. The UI immediately transitions to the locked state shown above. The form data is NOT lost — it's auto-saved to IndexedDB, and the locked view includes a "Download my draft" link so the user can at least keep their work.

**Frontend-enforced deadline:**
The client also checks the deadline locally (from the event data fetched at page load). If the client clock is past the deadline, the form renders the locked state immediately without waiting for the server. If the client clock differs from the server clock, the server's timestamp wins — the client shows a banner: _"Server time differs from your local time. All times are in UTC."_
