# Requirements Document

## Introduction

A single-page "life dashboard" web application built with vanilla HTML, CSS, and JavaScript. The dashboard runs entirely in the browser with no backend, persisting all user data via the Local Storage API. It provides four core widgets: a greeting with live clock, a Pomodoro-style focus timer, a to-do list, and a quick-links launcher. The goal is a clean, minimal interface that loads instantly and requires zero setup.

## Glossary

- **Dashboard**: The single HTML page that hosts all widgets.
- **Greeting_Widget**: The section of the Dashboard that displays the current time, date, and a time-of-day greeting.
- **Focus_Timer**: The countdown timer widget that implements a 25-minute work session.
- **Todo_List**: The widget that manages the user's task items.
- **Task**: A single to-do item with a title, completion state, and a unique identifier.
- **Quick_Links**: The widget that displays user-defined shortcut buttons to external URLs.
- **Link**: A single quick-link entry consisting of a label and a URL.
- **Storage**: The browser's Local Storage API used to persist all user data client-side.
- **User**: The person interacting with the Dashboard in a modern web browser.

---

## Requirements

### Requirement 1: Live Greeting

**User Story:** As a User, I want to see the current time, date, and a contextual greeting, so that I have an at-a-glance sense of the moment when I open the Dashboard.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL display the current time updated every second.
2. THE Greeting_Widget SHALL display the current date in a human-readable format (e.g., "Monday, July 14 2025").
3. WHEN the local hour is between 05:00 and 11:59, THE Greeting_Widget SHALL display the greeting "Good morning".
4. WHEN the local hour is between 12:00 and 17:59, THE Greeting_Widget SHALL display the greeting "Good afternoon".
5. WHEN the local hour is between 18:00 and 21:59, THE Greeting_Widget SHALL display the greeting "Good evening".
6. WHEN the local hour is between 22:00 and 04:59, THE Greeting_Widget SHALL display the greeting "Good night".

---

### Requirement 2: Focus Timer

**User Story:** As a User, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can time focused work sessions without leaving the Dashboard.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialise with a countdown value of 25 minutes and 00 seconds (25:00).
2. WHEN the User activates the start control, THE Focus_Timer SHALL begin counting down one second per second.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the User activates the stop control, THE Focus_Timer SHALL pause the countdown and retain the current remaining time.
5. WHEN the User activates the reset control, THE Focus_Timer SHALL stop any active countdown and restore the displayed time to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and notify the User with a browser alert or audible signal.
7. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL disable the start control to prevent duplicate timers.

---

### Requirement 3: To-Do List — Add and Display Tasks

**User Story:** As a User, I want to add tasks to a list and see them displayed, so that I can track what I need to do.

#### Acceptance Criteria

1. THE Todo_List SHALL provide an input field and a submit control for entering a new Task title.
2. WHEN the User submits a non-empty Task title, THE Todo_List SHALL add the Task to the list and display it.
3. IF the User submits an empty or whitespace-only Task title, THEN THE Todo_List SHALL reject the submission and display an inline validation message.
4. THE Todo_List SHALL assign each Task a unique identifier at creation time.
5. WHEN the Dashboard loads, THE Todo_List SHALL retrieve and display all Tasks previously saved in Storage.

---

### Requirement 4: To-Do List — Edit Tasks

**User Story:** As a User, I want to edit an existing task's title, so that I can correct or update it without deleting and re-adding it.

#### Acceptance Criteria

1. THE Todo_List SHALL provide an edit control for each Task.
2. WHEN the User activates the edit control for a Task, THE Todo_List SHALL replace the Task title display with an editable input field pre-populated with the current title.
3. WHEN the User confirms the edit with a non-empty title, THE Todo_List SHALL update the Task title and return to display mode.
4. IF the User confirms the edit with an empty or whitespace-only title, THEN THE Todo_List SHALL reject the change and retain the original Task title.
5. WHEN the User cancels the edit, THE Todo_List SHALL discard any changes and return to display mode.

---

### Requirement 5: To-Do List — Complete and Delete Tasks

**User Story:** As a User, I want to mark tasks as done and delete tasks I no longer need, so that I can manage my list effectively.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a completion toggle control for each Task.
2. WHEN the User activates the completion toggle for an incomplete Task, THE Todo_List SHALL mark the Task as complete and apply a visual distinction (e.g., strikethrough text).
3. WHEN the User activates the completion toggle for a complete Task, THE Todo_List SHALL mark the Task as incomplete and remove the visual distinction.
4. THE Todo_List SHALL provide a delete control for each Task.
5. WHEN the User activates the delete control for a Task, THE Todo_List SHALL remove the Task from the list permanently.

---

### Requirement 6: To-Do List — Persistence

**User Story:** As a User, I want my tasks to be saved automatically, so that they are still present when I reopen the Dashboard.

#### Acceptance Criteria

1. WHEN a Task is added, edited, completed, or deleted, THE Todo_List SHALL write the updated task collection to Storage immediately.
2. WHEN the Dashboard loads, THE Todo_List SHALL read the task collection from Storage and restore all Tasks to their last-saved state.
3. IF Storage contains no task data, THEN THE Todo_List SHALL display an empty list with no errors.

---

### Requirement 7: Quick Links — Add and Display Links

**User Story:** As a User, I want to add shortcut buttons for my favourite websites, so that I can open them quickly from the Dashboard.

#### Acceptance Criteria

1. THE Quick_Links widget SHALL provide input fields for a Link label and a Link URL, and a submit control.
2. WHEN the User submits a Link with a non-empty label and a valid URL, THE Quick_Links widget SHALL add the Link and display it as a clickable button.
3. IF the User submits a Link with an empty label or an empty URL, THEN THE Quick_Links widget SHALL reject the submission and display an inline validation message.
4. WHEN the User activates a Link button, THE Quick_Links widget SHALL open the associated URL in a new browser tab.
5. WHEN the Dashboard loads, THE Quick_Links widget SHALL retrieve and display all Links previously saved in Storage.

---

### Requirement 8: Quick Links — Delete Links

**User Story:** As a User, I want to remove quick links I no longer need, so that the launcher stays relevant.

#### Acceptance Criteria

1. THE Quick_Links widget SHALL provide a delete control for each Link.
2. WHEN the User activates the delete control for a Link, THE Quick_Links widget SHALL remove the Link from the display permanently.

---

### Requirement 9: Quick Links — Persistence

**User Story:** As a User, I want my quick links to be saved automatically, so that they are still present when I reopen the Dashboard.

#### Acceptance Criteria

1. WHEN a Link is added or deleted, THE Quick_Links widget SHALL write the updated link collection to Storage immediately.
2. WHEN the Dashboard loads, THE Quick_Links widget SHALL read the link collection from Storage and restore all Links.
3. IF Storage contains no link data, THEN THE Quick_Links widget SHALL display an empty link list with no errors.

---

### Requirement 10: Layout and Visual Design

**User Story:** As a User, I want a clean, readable interface that works across modern browsers, so that the Dashboard is pleasant and easy to use every day.

#### Acceptance Criteria

1. THE Dashboard SHALL render correctly in the latest stable versions of Chrome, Firefox, Edge, and Safari without polyfills or build tools.
2. THE Dashboard SHALL present all four widgets in a clear visual hierarchy with consistent spacing and typography.
3. THE Dashboard SHALL be usable as a standalone HTML file opened directly in a browser (file:// protocol) with no server required.
4. THE Dashboard SHALL apply a responsive layout so that all widgets remain readable and usable on viewport widths from 320px to 2560px.
