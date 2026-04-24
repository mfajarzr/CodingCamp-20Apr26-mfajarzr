/**
 * validateUrl — returns false if str is not a parseable URL.
 * Uses the URL constructor in a try/catch.
 *
 * @param {string} str
 * @returns {boolean}
 */
export function validateUrl(str) {
    if (typeof str !== 'string' || str.trim().length === 0) return false;
    try {
        new URL(str);
        return true;
    } catch {
        return false;
    }
}

/**
 * validateLabel — returns false for empty or whitespace-only strings.
 *
 * @param {string} str
 * @returns {boolean}
 */
export function validateLabel(str) {
    return typeof str === 'string' && str.trim().length > 0;
}

/**
 * generateLinkId — returns a unique string id.
 * Uses crypto.randomUUID() when available, falls back to Date.now + Math.random.
 *
 * @returns {string}
 */
export function generateLinkId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return Date.now().toString() + Math.random().toString(36).slice(2);
}

/**
 * createLink — creates a new Link object.
 *
 * @param {string} label - non-empty, will be trimmed
 * @param {string} url   - valid URL string
 * @returns {{ id: string, label: string, url: string }}
 */
export function createLink(label, url) {
    return {
        id: generateLinkId(),
        label: label.trim(),
        url: url.trim(),
    };
}
