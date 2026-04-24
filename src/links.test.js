import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { validateUrl, validateLabel, createLink } from './links.js';
import { StorageService } from './storage.js';

// ---------------------------------------------------------------------------
// Helper functions replicating LinksWidget CRUD logic (without DOM)
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'tld_links';

function loadLinks() {
    return StorageService.get(STORAGE_KEY) ?? [];
}

function saveLinks(links) {
    StorageService.set(STORAGE_KEY, links);
}

function addLink(links, label, url) {
    if (!validateLabel(label) || !validateUrl(url)) return links;
    const link = createLink(label, url);
    const next = [...links, link];
    saveLinks(next);
    return next;
}

function deleteLink(links, id) {
    const next = links.filter(l => l.id !== id);
    saveLinks(next);
    return next;
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const labelArb = fc.string({ minLength: 1 }).filter(s => s.trim().length > 0);
const urlArb = fc.constantFrom(
    'https://example.com',
    'https://google.com',
    'http://localhost:3000',
    'https://github.com/user/repo'
);
const linkArb = fc.record({
    id: fc.uuid(),
    label: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    url: fc.constantFrom('https://example.com', 'https://google.com'),
});

// ---------------------------------------------------------------------------
// Reset localStorage between tests
// ---------------------------------------------------------------------------

beforeEach(() => {
    localStorage.clear();
});

// ---------------------------------------------------------------------------
// Property 9: Link addition round-trip
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 9: Link addition round-trip
describe('Property 9: Link addition round-trip', () => {
    it('storage contains link with matching label and URL', () => {
        // Validates: Requirements 7.2, 9.1
        fc.assert(
            fc.property(
                fc.tuple(labelArb, urlArb),
                ([label, url]) => {
                    localStorage.clear();
                    const links = addLink([], label, url);
                    const stored = loadLinks();
                    expect(stored.length).toBe(1);
                    expect(stored[0].label).toBe(label.trim());
                    expect(stored[0].url).toBe(url.trim());
                    expect(links[0].label).toBe(label.trim());
                    expect(links[0].url).toBe(url.trim());
                }
            ),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 10: Link deletion removes exactly one link
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 10: Link deletion removes exactly one link
describe('Property 10: Link deletion removes exactly one link', () => {
    it('collection length decreases by 1 and id is absent', () => {
        // Validates: Requirements 8.2
        fc.assert(
            fc.property(
                fc.array(linkArb, { minLength: 1 }).chain(links =>
                    fc.tuple(
                        fc.constant(links),
                        fc.integer({ min: 0, max: links.length - 1 })
                    )
                ),
                ([links, idx]) => {
                    localStorage.clear();
                    // Deduplicate ids to avoid ambiguity
                    const unique = links.filter((l, i, arr) => arr.findIndex(x => x.id === l.id) === i);
                    if (unique.length === 0) return;
                    const target = unique[idx % unique.length];
                    saveLinks(unique);
                    const after = deleteLink(unique, target.id);
                    expect(after.length).toBe(unique.length - 1);
                    expect(after.find(l => l.id === target.id)).toBeUndefined();
                    const stored = loadLinks();
                    expect(stored.length).toBe(unique.length - 1);
                    expect(stored.find(l => l.id === target.id)).toBeUndefined();
                }
            ),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Property 11: Storage persistence round-trip (links)
// ---------------------------------------------------------------------------

// Feature: todo-life-dashboard, Property 11: Storage persistence round-trip (links)
describe('Property 11: Storage persistence round-trip (links)', () => {
    it('deserialise(serialise(links)) deep-equals original links', () => {
        // Validates: Requirements 9.1, 9.2
        fc.assert(
            fc.property(fc.array(linkArb), (links) => {
                localStorage.clear();
                saveLinks(links);
                const roundTripped = loadLinks();
                expect(roundTripped).toEqual(links);
                // Also verify via JSON round-trip directly
                expect(JSON.parse(JSON.stringify(links))).toEqual(links);
            }),
            { numRuns: 100 }
        );
    });
});

// ---------------------------------------------------------------------------
// Unit tests for LinksWidget helpers
// ---------------------------------------------------------------------------

describe('validateUrl — unit tests', () => {
    // Validates: Requirements 7.2, 7.3
    it('returns false for a non-URL string', () => {
        expect(validateUrl('not-a-url')).toBe(false);
    });

    it('returns true for a valid https URL', () => {
        expect(validateUrl('https://example.com')).toBe(true);
    });
});

describe('LinksWidget CRUD — unit tests', () => {
    // Validates: Requirements 7.2
    it('adding a link to an empty list produces length 1 in storage', () => {
        const links = addLink([], 'Example', 'https://example.com');
        expect(links.length).toBe(1);
        expect(links[0].label).toBe('Example');
        expect(links[0].url).toBe('https://example.com');
        expect(loadLinks().length).toBe(1);
    });

    // Validates: Requirements 8.2
    it('deleting the only link produces an empty list', () => {
        const links = addLink([], 'Example', 'https://example.com');
        const after = deleteLink(links, links[0].id);
        expect(after.length).toBe(0);
        expect(loadLinks().length).toBe(0);
    });
});
