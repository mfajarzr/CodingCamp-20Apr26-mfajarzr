/**
 * validateTitle — returns false for empty or whitespace-only strings.
 *
 * @param {string} str
 * @returns {boolean}
 */
export function validateTitle(str) {
    return typeof str === 'string' && str.trim().length > 0;
}

/**
 * generateId — returns a unique string id.
 * Uses crypto.randomUUID() when available, falls back to Date.now + Math.random.
 *
 * @returns {string}
 */
export function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return Date.now().toString() + Math.random().toString(36).slice(2);
}

/**
 * createTask — creates a new Task object with the given title.
 *
 * @param {string} title - non-empty, will be trimmed
 * @returns {{ id: string, title: string, completed: boolean, createdAt: number }}
 */
export function createTask(title) {
    return {
        id: generateId(),
        title: title.trim(),
        completed: false,
        createdAt: Date.now(),
    };
}
