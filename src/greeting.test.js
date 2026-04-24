import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { getGreeting } from './greeting.js';

// Unit tests — Requirements 1.3, 1.4, 1.5, 1.6
describe('getGreeting — boundary hours', () => {
    it('hour 0 → Good night', () => {
        expect(getGreeting(0)).toBe('Good night');
    });

    it('hour 5 → Good morning (lower boundary)', () => {
        expect(getGreeting(5)).toBe('Good morning');
    });

    it('hour 12 → Good afternoon (lower boundary)', () => {
        expect(getGreeting(12)).toBe('Good afternoon');
    });

    it('hour 18 → Good evening (lower boundary)', () => {
        expect(getGreeting(18)).toBe('Good evening');
    });

    it('hour 22 → Good night (upper evening boundary + 1)', () => {
        expect(getGreeting(22)).toBe('Good night');
    });
});

describe('date string format', () => {
    it('current date string is non-empty and human-readable', () => {
        const date = new Date();
        const dateStr = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        expect(dateStr).toBeTruthy();
        expect(dateStr.length).toBeGreaterThan(0);
        // Should contain a recognisable day name
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        expect(days.some(d => dateStr.includes(d))).toBe(true);
    });
});

// Feature: todo-life-dashboard, Property 1: Greeting correctness for all hours
describe('getGreeting', () => {
    const VALID_GREETINGS = ['Good morning', 'Good afternoon', 'Good evening', 'Good night'];

    it('Property 1: returns one of the four greeting strings for any hour in [0, 23] and matches the correct range', () => {
        // Validates: Requirements 1.3, 1.4, 1.5, 1.6
        fc.assert(
            fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
                const result = getGreeting(hour);

                // Must be one of the four defined strings
                expect(VALID_GREETINGS).toContain(result);

                // Must match the correct hour range
                if (hour >= 5 && hour <= 11) {
                    expect(result).toBe('Good morning');
                } else if (hour >= 12 && hour <= 17) {
                    expect(result).toBe('Good afternoon');
                } else if (hour >= 18 && hour <= 21) {
                    expect(result).toBe('Good evening');
                } else {
                    // 22–23 and 0–4
                    expect(result).toBe('Good night');
                }
            }),
            { numRuns: 100 }
        );
    });
});
