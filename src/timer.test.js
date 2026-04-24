import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { renderTime } from './timer.js';

// Unit tests for TimerWidget render — Requirements 2.1, 2.3
describe('renderTime unit tests', () => {
    it('render(0) returns "00:00"', () => {
        expect(renderTime(0)).toBe('00:00');
    });

    it('render(1500) returns "25:00"', () => {
        expect(renderTime(1500)).toBe('25:00');
    });

    it('render(90) returns "01:30"', () => {
        expect(renderTime(90)).toBe('01:30');
    });
});

// Feature: todo-life-dashboard, Property 12: Timer display format
describe('Property 12: Timer display format', () => {
    it('output matches MM:SS pattern and MM * 60 + SS === remaining', () => {
        // Validates: Requirements 2.1, 2.3
        fc.assert(
            fc.property(fc.integer({ min: 0, max: 1500 }), (remaining) => {
                const result = renderTime(remaining);

                // Must match MM:SS pattern
                expect(result).toMatch(/^\d{2}:\d{2}$/);

                // Parse MM and SS from result
                const [mmStr, ssStr] = result.split(':');
                const mm = parseInt(mmStr, 10);
                const ss = parseInt(ssStr, 10);

                // MM * 60 + SS must equal remaining
                expect(mm * 60 + ss).toBe(remaining);
            }),
            { numRuns: 100 }
        );
    });
});
