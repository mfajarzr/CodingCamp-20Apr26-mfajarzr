# Design Document: Todo Life Dashboard

## Overview

The Todo Life Dashboard is a self-contained, single-file web application (`dashboard.html`) that runs entirely in the browser with no server, build tools, or external dependencies. All user data is persisted via the browser's `localStorage` API.

The application is composed of four independent widgets rendered on a single page:

1. **Greeting Widget** — live clock, date, and time-of-day greeting
2. **Focus Timer** — 25-minute Pomodoro-style countdown
3. **To-Do List** — full CRUD task management with persistence
4. **Quick Links** — user-defined URL shortcuts with persistence

The entire application is delivered as a single `.html` file using vanilla HTML5, CSS3, and ES6+ JavaScript. No frameworks, no bundlers, no network requests.

---

## Architecture

The application follows a simple **widget-per-module** architecture. Each widget is a self-contained JavaScript object (module pattern) with its own state, DOM references, and storage key. Widgets do not communicate with each other.

```
dashboard.html
├── <style>          — all CSS (custom properties, layout, widget styles)
└── <body>
    ├── #greeting    — Greeting Widget DOM
    ├── #timer       — Focus Timer DOM
    ├── #todo        — To-Do List DOM
    └── #links       — Quick Links DOM
└── <script>
    ├── StorageService   — thin wrapper around localStorage
    ├── GreetingWidget   — clock/date/greeting logic
    ├── TimerWidget      — countdown logic
    ├── TodoWidget       — task CRUD + persistence
    ├── LinksWidget      — link CRUD + persistence
    └── init()           — bootstraps all widgets on DOMContentLoaded
```

### Key Architectural Decisions

- **No framework**: keeps the file self-contained and instantly loadable via `file://`.
- **Module pattern (IIFE)**: each widget is an immediately-invoked function expression returning a public API, avoiding global namespace pollution.
- **Single source of truth in localStorage**: widgets read from storage on load and write on every mutation.
- **No build step**: the file is the artifact — edit and open.

---

## Components and Interfaces

### StorageService

A thin wrapper that serialises/deserialises JSON to/from `localStorage`.

```js
StorageService = {
  get(key)        // → parsed value or null
  set(key, value) // → void (JSON.stringify)
  remove(key)     // → void
}
```

Storage keys:
- `"tld_tasks"` — array of Task objects
- `"tld_links"` — array of Link objects

### GreetingWidget

Manages the greeting section. Uses `setInterval` (1 000 ms) to update the clock.

```js
GreetingWidget = {
  init(containerEl) // → void; starts interval, renders initial state
  // private:
  // tick()         — updates time, date, greeting text
  // getGreeting(hour) → string
}
```

### TimerWidget

Manages the countdown timer. Uses a single `setInterval` reference stored in closure.

```js
TimerWidget = {
  init(containerEl) // → void; binds controls, renders 25:00
  // private:
  // start()        — begins interval, disables start button
  // stop()         — clears interval, retains remaining time
  // reset()        — clears interval, restores 25:00
  // tick()         — decrements seconds, checks for 00:00
  // render()       — updates display string "MM:SS"
  // notify()       — fires alert / AudioContext beep
}
```

### TodoWidget

Manages the task list. Renders the full list from an in-memory array that is kept in sync with `localStorage`.

```js
TodoWidget = {
  init(containerEl) // → void; loads from storage, renders list
  // private:
  // addTask(title)          — creates Task, saves, re-renders
  // editTask(id, newTitle)  — mutates Task, saves, re-renders
  // toggleTask(id)          — flips completed, saves, re-renders
  // deleteTask(id)          — removes Task, saves, re-renders
  // save()                  — StorageService.set("tld_tasks", tasks)
  // render()                — rebuilds task list DOM
  // validateTitle(str) → bool
}
```

### LinksWidget

Manages the quick-links collection. Same pattern as TodoWidget.

```js
LinksWidget = {
  init(containerEl) // → void; loads from storage, renders links
  // private:
  // addLink(label, url)  — creates Link, saves, re-renders
  // deleteLink(id)       — removes Link, saves, re-renders
  // save()               — StorageService.set("tld_links", links)
  // render()             — rebuilds link buttons DOM
  // validateUrl(str) → bool
}
```

---

## Data Models

### Task

```js
{
  id:        string,   // crypto.randomUUID() or Date.now().toString()
  title:     string,   // non-empty, trimmed
  completed: boolean,  // false on creation
  createdAt: number    // Date.now() timestamp
}
```

### Link

```js
{
  id:    string,  // crypto.randomUUID() or Date.now().toString()
  label: string,  // non-empty, trimmed
  url:   string   // non-empty; validated with URL constructor
}
```

### Storage Schema

Both collections are stored as JSON arrays:

```
localStorage["tld_tasks"] = "[{id, title, completed, createdAt}, ...]"
localStorage["tld_links"] = "[{id, label, url}, ...]"
```

On load, if a key is absent or unparseable, the widget falls back to an empty array.

### Greeting Logic

The greeting string is derived from the local hour:

| Hour range  | Greeting        |
|-------------|-----------------|
| 05:00–11:59 | "Good morning"  |
| 12:00–17:59 | "Good afternoon"|
| 18:00–21:59 | "Good evening"  |
| 22:00–04:59 | "Good night"    |

### Timer State

```js
{
  remaining: number,  // seconds remaining (starts at 1500)
  running:   boolean  // whether interval is active
}
```

---

## Layout and Visual Design

The layout uses CSS Grid at the page level with a two-column arrangement on wider viewports, collapsing to a single column below ~640px.

```
┌─────────────────────────────────┐
│         Greeting Widget         │  ← full width
├─────────────────┬───────────────┤
│   Focus Timer   │  Quick Links  │  ← two columns
├─────────────────┴───────────────┤
│           To-Do List            │  ← full width
└─────────────────────────────────┘
```

CSS custom properties drive the colour scheme and spacing, making theming straightforward. No external fonts or icon libraries are used — Unicode characters serve as icons (✓, ✕, ✎).

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting correctness for all hours

*For any* integer hour in [0, 23], `getGreeting(hour)` SHALL return exactly one of the four defined greeting strings, and the returned string SHALL match the hour range specified in Requirements 1.3–1.6.

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 2: Task addition round-trip

*For any* non-empty, non-whitespace task title, adding a task and then reading `localStorage["tld_tasks"]` SHALL produce a collection that contains a task with that exact (trimmed) title and `completed: false`.

**Validates: Requirements 3.2, 6.1**

---

### Property 3: Whitespace task titles are rejected

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), attempting to add it as a task title SHALL leave the task collection unchanged.

**Validates: Requirements 3.3**

---

### Property 4: Task edit round-trip

*For any* existing task and any non-empty, non-whitespace replacement title, editing the task and then reading the collection from storage SHALL produce a task with the updated title and the same `id` and `completed` state as before.

**Validates: Requirements 4.3, 6.1**

---

### Property 5: Whitespace edit titles are rejected

*For any* existing task, confirming an edit with a whitespace-only title SHALL leave the task's title unchanged in both the in-memory collection and storage.

**Validates: Requirements 4.4**

---

### Property 6: Completion toggle is an involution

*For any* task, toggling its completion state twice SHALL return the task to its original `completed` value (round-trip / idempotence of double-toggle).

**Validates: Requirements 5.2, 5.3**

---

### Property 7: Task deletion removes exactly one task

*For any* task collection and any task id present in that collection, deleting the task by id SHALL produce a collection whose length is exactly one less than before, and which contains no task with that id.

**Validates: Requirements 5.5**

---

### Property 8: Storage persistence round-trip (tasks)

*For any* task collection written to storage via `save()`, deserialising the stored JSON SHALL produce a collection structurally equal to the original (same ids, titles, completed states, createdAt values).

**Validates: Requirements 6.1, 6.2**

---

### Property 9: Link addition round-trip

*For any* non-empty label and valid URL, adding a link and then reading `localStorage["tld_links"]` SHALL produce a collection that contains a link with that exact label and URL.

**Validates: Requirements 7.2, 9.1**

---

### Property 10: Link deletion removes exactly one link

*For any* link collection and any link id present in that collection, deleting the link by id SHALL produce a collection whose length is exactly one less than before, and which contains no link with that id.

**Validates: Requirements 8.2**

---

### Property 11: Storage persistence round-trip (links)

*For any* link collection written to storage via `save()`, deserialising the stored JSON SHALL produce a collection structurally equal to the original (same ids, labels, URLs).

**Validates: Requirements 9.1, 9.2**

---

### Property 12: Timer display format

*For any* remaining-seconds value in [0, 1500], the rendered display string SHALL match the pattern `MM:SS` where MM is zero-padded minutes and SS is zero-padded seconds, and `MM * 60 + SS === remaining`.

**Validates: Requirements 2.1, 2.3**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage` unavailable (private browsing, quota exceeded) | Wrap all storage calls in try/catch; widgets degrade gracefully — data is lost on reload but the UI remains functional |
| Corrupt/unparseable JSON in storage | `StorageService.get` returns `null` on parse error; widgets treat `null` as empty collection |
| Invalid URL submitted for a link | `LinksWidget.validateUrl` uses `new URL(str)` inside try/catch; rejects and shows inline error |
| Empty/whitespace task or link title | Client-side validation before any mutation; inline error message shown, no state change |
| `crypto.randomUUID` unavailable (old browser) | Fall back to `Date.now().toString() + Math.random()` for id generation |
| Timer reaches 00:00 | `clearInterval`, show `alert("Time's up!")` and optionally play a short beep via `AudioContext` |

---

## Testing Strategy

### Unit Tests (example-based)

Run with any lightweight test runner (e.g., plain `<script type="module">` test harness, or Vitest with jsdom).

- `StorageService.get` returns `null` when key is absent
- `StorageService.get` returns `null` when stored value is malformed JSON
- `getGreeting(hour)` returns correct string for each boundary hour (0, 5, 12, 18, 22)
- `validateTitle("")` returns `false`; `validateTitle("  ")` returns `false`; `validateTitle("Buy milk")` returns `true`
- `validateUrl("not-a-url")` returns `false`; `validateUrl("https://example.com")` returns `true`
- Timer `render(0)` → `"00:00"`, `render(1500)` → `"25:00"`, `render(90)` → `"01:30"`
- Adding a task to an empty list produces a list of length 1
- Deleting the only task produces an empty list
- Toggling a task twice returns it to its original state

### Property-Based Tests

Use **fast-check** (JavaScript) configured for a minimum of **100 iterations** per property.

Each test is tagged with a comment in the format:
`// Feature: todo-life-dashboard, Property N: <property text>`

| Property | Generator | Assertion |
|---|---|---|
| P1: Greeting correctness | `fc.integer({min:0, max:23})` | result is one of four strings and matches hour range |
| P2: Task addition round-trip | `fc.string({minLength:1}).filter(s => s.trim().length > 0)` | storage contains task with trimmed title, completed=false |
| P3: Whitespace rejection | `fc.stringOf(fc.constantFrom(' ','\t','\n'), {minLength:1})` | collection length unchanged |
| P4: Task edit round-trip | `fc.tuple(taskArb, fc.string().filter(s=>s.trim().length>0))` | updated title in storage, id and completed unchanged |
| P5: Whitespace edit rejection | `fc.tuple(taskArb, whitespaceArb)` | title unchanged in memory and storage |
| P6: Toggle involution | `taskArb` | double-toggle restores original completed value |
| P7: Delete removes exactly one | `fc.array(taskArb, {minLength:1})` + pick random id | length decreases by 1, id absent |
| P8: Storage round-trip (tasks) | `fc.array(taskArb)` | deserialise(serialise(tasks)) deep-equals tasks |
| P9: Link addition round-trip | `fc.tuple(labelArb, urlArb)` | storage contains link with matching label and url |
| P10: Link delete removes exactly one | `fc.array(linkArb, {minLength:1})` + pick random id | length decreases by 1, id absent |
| P11: Storage round-trip (links) | `fc.array(linkArb)` | deserialise(serialise(links)) deep-equals links |
| P12: Timer display format | `fc.integer({min:0, max:1500})` | output matches `MM:SS` pattern and encodes correct value |

### Integration / Smoke Tests

- Open `dashboard.html` via `file://` in Chrome, Firefox, Edge, Safari — verify all four widgets render without console errors.
- Add a task, reload the page — verify task persists.
- Add a link, reload the page — verify link persists.
- Clear `localStorage`, reload — verify all widgets show empty state without errors.
