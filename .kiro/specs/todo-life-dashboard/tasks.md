# Implementation Plan: Todo Life Dashboard

## Overview

Build `dashboard.html` as a single self-contained file using vanilla HTML5, CSS3, and ES6+ JavaScript. No frameworks, no build tools, no server. All widgets are implemented as IIFE modules; data is persisted via `localStorage`.

## Tasks

- [x] 1. Set up the HTML skeleton and CSS foundation
  - Create `dashboard.html` with the four widget sections (`#greeting`, `#timer`, `#todo`, `#links`)
  - Add CSS custom properties for colour scheme and spacing
  - Implement the CSS Grid page layout (full-width greeting, two-column timer/links row, full-width todo)
  - Add responsive breakpoint collapsing to single column below ~640px
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 2. Implement StorageService
  - [x] 2.1 Write the `StorageService` IIFE with `get`, `set`, and `remove` methods
    - Wrap all `localStorage` calls in try/catch for graceful degradation
    - `get` returns `null` on missing key or unparseable JSON
    - _Requirements: 6.1, 6.2, 6.3, 9.1, 9.2, 9.3_

  - [x] 2.2 Write unit tests for StorageService
    - Test `get` returns `null` when key is absent
    - Test `get` returns `null` when stored value is malformed JSON
    - Test `set` then `get` round-trip returns original value
    - _Requirements: 6.2, 6.3_

- [x] 3. Implement GreetingWidget
  - [x] 3.1 Write the `GreetingWidget` IIFE with `init(containerEl)` and private `tick()` / `getGreeting(hour)`
    - Display current time updated every second via `setInterval(1000)`
    - Display current date in human-readable format (e.g., "Monday, July 14 2025")
    - Derive greeting string from local hour using the four defined ranges
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x] 3.2 Write property test for greeting correctness (Property 1)
    - **Property 1: Greeting correctness for all hours**
    - **Validates: Requirements 1.3, 1.4, 1.5, 1.6**
    - Generator: `fc.integer({min:0, max:23})`
    - Assert result is one of the four strings and matches the correct hour range

  - [x] 3.3 Write unit tests for GreetingWidget
    - Test `getGreeting` at each boundary hour: 0, 5, 12, 18, 22
    - Test date string format is non-empty and human-readable
    - _Requirements: 1.3, 1.4, 1.5, 1.6_

- [x] 4. Implement TimerWidget
  - [x] 4.1 Write the `TimerWidget` IIFE with `init(containerEl)` and private `start`, `stop`, `reset`, `tick`, `render`, `notify`
    - Initialise display to 25:00 (1500 seconds)
    - `start` begins `setInterval` countdown and disables the start button
    - `stop` clears the interval and retains remaining time
    - `reset` clears the interval and restores 1500 seconds
    - `tick` decrements remaining seconds and calls `render`; at 0 calls `notify` and stops
    - `render(seconds)` formats as zero-padded `MM:SS`
    - `notify` fires `alert("Time's up!")` and optionally plays an `AudioContext` beep
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [x] 4.2 Write property test for timer display format (Property 12)
    - **Property 12: Timer display format**
    - **Validates: Requirements 2.1, 2.3**
    - Generator: `fc.integer({min:0, max:1500})`
    - Assert output matches `MM:SS` pattern and `MM * 60 + SS === remaining`

  - [x] 4.3 Write unit tests for TimerWidget render
    - Test `render(0)` → `"00:00"`, `render(1500)` → `"25:00"`, `render(90)` → `"01:30"`
    - _Requirements: 2.1, 2.3_

- [x] 5. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement TodoWidget — core CRUD
  - [x] 6.1 Write the `TodoWidget` IIFE with `init(containerEl)` and private helpers
    - Load tasks from `StorageService.get("tld_tasks")` on init; fall back to `[]`
    - `addTask(title)` — validate, create Task object (`id`, `title`, `completed: false`, `createdAt`), save, re-render
    - `editTask(id, newTitle)` — validate, mutate title in array, save, re-render
    - `toggleTask(id)` — flip `completed`, save, re-render
    - `deleteTask(id)` — remove from array, save, re-render
    - `validateTitle(str)` — returns `false` for empty or whitespace-only strings
    - Use `crypto.randomUUID()` with fallback to `Date.now().toString() + Math.random()` for id generation
    - _Requirements: 3.1, 3.2, 3.4, 3.5, 4.1, 4.2, 4.3, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3_

  - [x] 6.2 Write property test for task addition round-trip (Property 2)
    - **Property 2: Task addition round-trip**
    - **Validates: Requirements 3.2, 6.1**
    - Generator: `fc.string({minLength:1}).filter(s => s.trim().length > 0)`
    - Assert storage contains task with trimmed title and `completed: false`

  - [x] 6.3 Write property test for whitespace task title rejection (Property 3)
    - **Property 3: Whitespace task titles are rejected**
    - **Validates: Requirements 3.3**
    - Generator: `fc.stringOf(fc.constantFrom(' ', '\t', '\n'), {minLength:1})`
    - Assert collection length is unchanged after attempted add

  - [x] 6.4 Write property test for task edit round-trip (Property 4)
    - **Property 4: Task edit round-trip**
    - **Validates: Requirements 4.3, 6.1**
    - Generator: `fc.tuple(taskArb, fc.string().filter(s => s.trim().length > 0))`
    - Assert updated title in storage; `id` and `completed` unchanged

  - [x] 6.5 Write property test for whitespace edit rejection (Property 5)
    - **Property 5: Whitespace edit titles are rejected**
    - **Validates: Requirements 4.4**
    - Generator: `fc.tuple(taskArb, whitespaceArb)`
    - Assert title unchanged in memory and storage

  - [x] 6.6 Write property test for completion toggle involution (Property 6)
    - **Property 6: Completion toggle is an involution**
    - **Validates: Requirements 5.2, 5.3**
    - Generator: `taskArb`
    - Assert double-toggle restores original `completed` value

  - [x] 6.7 Write property test for task deletion (Property 7)
    - **Property 7: Task deletion removes exactly one task**
    - **Validates: Requirements 5.5**
    - Generator: `fc.array(taskArb, {minLength:1})` + pick random id
    - Assert collection length decreases by 1 and id is absent

  - [x] 6.8 Write property test for storage persistence round-trip — tasks (Property 8)
    - **Property 8: Storage persistence round-trip (tasks)**
    - **Validates: Requirements 6.1, 6.2**
    - Generator: `fc.array(taskArb)`
    - Assert `deserialise(serialise(tasks))` deep-equals original tasks

  - [x] 6.9 Write unit tests for TodoWidget
    - Test `validateTitle("")` → `false`, `validateTitle("  ")` → `false`, `validateTitle("Buy milk")` → `true`
    - Test adding a task to an empty list produces length 1
    - Test deleting the only task produces an empty list
    - Test toggling a task twice returns it to its original state
    - _Requirements: 3.2, 3.3, 5.2, 5.3, 5.5_

- [x] 7. Implement TodoWidget — inline edit and validation UI
  - [x] 7.1 Wire the edit control per task row in `render()`
    - Clicking edit replaces the title `<span>` with a pre-populated `<input>` and confirm/cancel buttons
    - Confirm with non-empty title calls `editTask`; confirm with whitespace shows inline error and retains original title
    - Cancel discards changes and re-renders
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 7.2 Wire the add-task form validation UI
    - Show inline validation message when empty/whitespace title is submitted
    - Clear validation message on next valid submission
    - _Requirements: 3.3_

- [x] 8. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement LinksWidget
  - [x] 9.1 Write the `LinksWidget` IIFE with `init(containerEl)` and private helpers
    - Load links from `StorageService.get("tld_links")` on init; fall back to `[]`
    - `addLink(label, url)` — validate both fields, create Link object, save, re-render
    - `deleteLink(id)` — remove from array, save, re-render
    - `validateUrl(str)` — uses `new URL(str)` in try/catch; returns `false` on error
    - Each link renders as a button that opens the URL in a new tab (`target="_blank"`)
    - Show inline validation message for empty label, empty URL, or invalid URL
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 9.1, 9.2, 9.3_

  - [x] 9.2 Write property test for link addition round-trip (Property 9)
    - **Property 9: Link addition round-trip**
    - **Validates: Requirements 7.2, 9.1**
    - Generator: `fc.tuple(labelArb, urlArb)`
    - Assert storage contains link with matching label and URL

  - [x] 9.3 Write property test for link deletion (Property 10)
    - **Property 10: Link deletion removes exactly one link**
    - **Validates: Requirements 8.2**
    - Generator: `fc.array(linkArb, {minLength:1})` + pick random id
    - Assert collection length decreases by 1 and id is absent

  - [x] 9.4 Write property test for storage persistence round-trip — links (Property 11)
    - **Property 11: Storage persistence round-trip (links)**
    - **Validates: Requirements 9.1, 9.2**
    - Generator: `fc.array(linkArb)`
    - Assert `deserialise(serialise(links))` deep-equals original links

  - [x] 9.5 Write unit tests for LinksWidget
    - Test `validateUrl("not-a-url")` → `false`
    - Test `validateUrl("https://example.com")` → `true`
    - Test adding a link produces length 1 in storage
    - Test deleting the only link produces an empty list
    - _Requirements: 7.2, 7.3, 8.2_

- [x] 10. Wire everything together in `init()`
  - [x] 10.1 Add the `init()` bootstrap function that calls each widget's `init()` on `DOMContentLoaded`
    - Pass each widget its corresponding container element
    - Ensure widgets initialise in order: Greeting → Timer → Todo → Links
    - _Requirements: 3.5, 7.5, 10.1, 10.3_

- [x] 11. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use **fast-check** with a minimum of 100 iterations per property
- Each property test comment format: `// Feature: todo-life-dashboard, Property N: <property text>`
- Unit tests can be run with a plain `<script type="module">` harness or Vitest with jsdom
- All widgets degrade gracefully when `localStorage` is unavailable
