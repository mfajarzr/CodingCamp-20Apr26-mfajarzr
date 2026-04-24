import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { validateTitle, generateId, createTask } from './todo.js';
import { StorageService } from './storage.js';

// ---------------------------------------------------------------------------
// Helper functions replicating TodoWidget CRUD logic (without DOM)
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'tld_tasks';

function loadTasks() {
    return StorageService.get(STORAGE_KEY) ?? [];
}

function saveTasks(tasks) {
    StorageService.set(STORAGE_KEY, tasks);
}

function addTask(tasks, title) {
    if (!validateTitle(title)) return tasks;
    const task = createTask(title);
    const next = [...tasks, task];
    saveTasks(next);
    return next;
}

function editTask(tasks, id, newTitle) {
    if (!validateTitle(newTitle)) return tasks;
    const next = tasks.map(t => t.id === id ? { ...t, title: newTitle.trim() } : t);
    saveTasks(next);
    return next;
}

function toggleTask(tasks, id) {
    const next = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    saveTasks(next);
    return next;
}

function deleteTask(tasks, id) {
    const next = tasks.filter(t => t.id !== id);
    saveTasks(next);
    return next;
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const taskArb = fc.record({
    id: fc.uuid(),
    title: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    completed: fc.boolean(),
    createdAt: fc.integer({ min: 0 }),
});

const whitespaceArb = fc.array(fc.constantFrom(' ', '\t', '\n'), { minLength: 1 }).map(chars => chars.join(''));

// ---------------------------------------------------------------------------
// Reset localStorage between tests
// ---------------------------------------------------------------------------

beforeEach(() => {
    localStorage.clear();
});

// ---------------------------------------------------------------------------
// Property 2: Task addition round-trip
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 2: Task addition round-trip
describe('Property 2: Task addition round-trip', () => {
    it('storage contains task with trimmed title and completed: false', () => {
        // Validates: Requirements 3.2, 6.1
        fc.assert(
            fc.property(
                fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
                (title) => {
                    localStorage.clear();
                    const tasks = addTask([], title);
                    const stored = loadTasks();
                    expect(stored.length).toBe(1);
                    expect(stored[0].title).toBe(title.trim());
                    expect(stored[0].completed).toBe(false);
                    expect(tasks[0].title).toBe(title.trim());
                    expect(tasks[0].completed).toBe(false);
                }
            ),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 3: Whitespace task titles are rejected
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 3: Whitespace task titles are rejected
describe('Property 3: Whitespace task titles are rejected', () => {
    it('collection length is unchanged after attempted add with whitespace title', () => {
        // Validates: Requirements 3.3
        fc.assert(
            fc.property(whitespaceArb, (title) => {
                localStorage.clear();
                const before = [];
                saveTasks(before);
                const after = addTask(before, title);
                expect(after.length).toBe(before.length);
                expect(loadTasks().length).toBe(before.length);
            }),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 4: Task edit round-trip
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 4: Task edit round-trip
describe('Property 4: Task edit round-trip', () => {
    it('updated title in storage; id and completed unchanged', () => {
        // Validates: Requirements 4.3, 6.1
        fc.assert(
            fc.property(
                fc.tuple(taskArb, fc.string().filter(s => s.trim().length > 0)),
                ([task, newTitle]) => {
                    localStorage.clear();
                    const initial = [task];
                    saveTasks(initial);
                    const updated = editTask(initial, task.id, newTitle);
                    const stored = loadTasks();
                    expect(stored.length).toBe(1);
                    expect(stored[0].title).toBe(newTitle.trim());
                    expect(stored[0].id).toBe(task.id);
                    expect(stored[0].completed).toBe(task.completed);
                    expect(updated[0].title).toBe(newTitle.trim());
                    expect(updated[0].id).toBe(task.id);
                    expect(updated[0].completed).toBe(task.completed);
                }
            ),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 5: Whitespace edit titles are rejected
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 5: Whitespace edit titles are rejected
describe('Property 5: Whitespace edit titles are rejected', () => {
    it('title unchanged in memory and storage after whitespace edit attempt', () => {
        // Validates: Requirements 4.4
        fc.assert(
            fc.property(
                fc.tuple(taskArb, whitespaceArb),
                ([task, badTitle]) => {
                    localStorage.clear();
                    const initial = [task];
                    saveTasks(initial);
                    const after = editTask(initial, task.id, badTitle);
                    const stored = loadTasks();
                    expect(after[0].title).toBe(task.title);
                    expect(stored[0].title).toBe(task.title);
                }
            ),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 6: Completion toggle is an involution
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 6: Completion toggle is an involution
describe('Property 6: Completion toggle is an involution', () => {
    it('double-toggle restores original completed value', () => {
        // Validates: Requirements 5.2, 5.3
        fc.assert(
            fc.property(taskArb, (task) => {
                localStorage.clear();
                const initial = [task];
                saveTasks(initial);
                const afterFirst = toggleTask(initial, task.id);
                const afterSecond = toggleTask(afterFirst, task.id);
                expect(afterSecond[0].completed).toBe(task.completed);
                expect(loadTasks()[0].completed).toBe(task.completed);
            }),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 7: Task deletion removes exactly one task
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 7: Task deletion removes exactly one task
describe('Property 7: Task deletion removes exactly one task', () => {
    it('collection length decreases by 1 and id is absent', () => {
        // Validates: Requirements 5.5
        fc.assert(
            fc.property(
                fc.array(taskArb, { minLength: 1 }).chain(tasks =>
                    fc.tuple(
                        fc.constant(tasks),
                        fc.integer({ min: 0, max: tasks.length - 1 })
                    )
                ),
                ([tasks, idx]) => {
                    localStorage.clear();
                    // Deduplicate ids to avoid ambiguity
                    const unique = tasks.filter((t, i, arr) => arr.findIndex(x => x.id === t.id) === i);
                    if (unique.length === 0) return;
                    const target = unique[idx % unique.length];
                    saveTasks(unique);
                    const after = deleteTask(unique, target.id);
                    expect(after.length).toBe(unique.length - 1);
                    expect(after.find(t => t.id === target.id)).toBeUndefined();
                    const stored = loadTasks();
                    expect(stored.length).toBe(unique.length - 1);
                    expect(stored.find(t => t.id === target.id)).toBeUndefined();
                }
            ),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 8: Storage persistence round-trip (tasks)
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 8: Storage persistence round-trip (tasks)
describe('Property 8: Storage persistence round-trip (tasks)', () => {
    it('deserialise(serialise(tasks)) deep-equals original tasks', () => {
        // Validates: Requirements 6.1, 6.2
        fc.assert(
            fc.property(fc.array(taskArb), (tasks) => {
                localStorage.clear();
                saveTasks(tasks);
                const roundTripped = loadTasks();
                expect(roundTripped).toEqual(tasks);
                // Also verify via JSON round-trip directly
                expect(JSON.parse(JSON.stringify(tasks))).toEqual(tasks);
            }),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Unit tests for TodoWidget helpers
// ---------------------------------------------------------------------------

describe('validateTitle — unit tests', () => {
    // Validates: Requirements 3.2, 3.3
    it('returns false for empty string', () => {
        expect(validateTitle('')).toBe(false);
    });

    it('returns false for whitespace-only string', () => {
        expect(validateTitle('  ')).toBe(false);
    });

    it('returns true for a normal title', () => {
        expect(validateTitle('Buy milk')).toBe(true);
    });
});

describe('TodoWidget CRUD — unit tests', () => {
    // Validates: Requirements 3.2
    it('adding a task to an empty list produces length 1', () => {
        const tasks = addTask([], 'Buy milk');
        expect(tasks.length).toBe(1);
        expect(tasks[0].title).toBe('Buy milk');
        expect(tasks[0].completed).toBe(false);
    });

    // Validates: Requirements 5.5
    it('deleting the only task produces an empty list', () => {
        const tasks = addTask([], 'Buy milk');
        const after = deleteTask(tasks, tasks[0].id);
        expect(after.length).toBe(0);
        expect(loadTasks().length).toBe(0);
    });

    // Validates: Requirements 5.2, 5.3
    it('toggling a task twice returns it to its original state', () => {
        const tasks = addTask([], 'Buy milk');
        const original = tasks[0].completed;
        const afterFirst = toggleTask(tasks, tasks[0].id);
        expect(afterFirst[0].completed).toBe(!original);
        const afterSecond = toggleTask(afterFirst, tasks[0].id);
        expect(afterSecond[0].completed).toBe(original);
    });
});
