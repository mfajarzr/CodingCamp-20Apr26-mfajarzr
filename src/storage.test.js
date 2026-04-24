import { describe, it, expect, beforeEach } from 'vitest';
import { StorageService } from './storage.js';

beforeEach(() => {
    localStorage.clear();
});

describe('StorageService', () => {
    // Requirements: 6.3 — IF Storage contains no task data, display empty list with no errors
    it('get returns null when key is absent', () => {
        expect(StorageService.get('nonexistent_key')).toBeNull();
    });

    // Requirements: 6.2 — graceful handling of corrupt/unparseable JSON
    it('get returns null when stored value is malformed JSON', () => {
        localStorage.setItem('bad_key', '{not valid json{{');
        expect(StorageService.get('bad_key')).toBeNull();
    });

    // Requirements: 6.2, 6.3 — set then get round-trip returns original value
    it('set then get round-trip returns original value for an object', () => {
        const value = { id: '1', title: 'Buy milk', completed: false };
        StorageService.set('tld_tasks', value);
        expect(StorageService.get('tld_tasks')).toEqual(value);
    });

    it('set then get round-trip returns original value for an array', () => {
        const tasks = [
            { id: '1', title: 'Task one', completed: false, createdAt: 1000 },
            { id: '2', title: 'Task two', completed: true, createdAt: 2000 }
        ];
        StorageService.set('tld_tasks', tasks);
        expect(StorageService.get('tld_tasks')).toEqual(tasks);
    });

    it('set then get round-trip returns original value for primitives', () => {
        StorageService.set('num_key', 42);
        expect(StorageService.get('num_key')).toBe(42);

        StorageService.set('str_key', 'hello');
        expect(StorageService.get('str_key')).toBe('hello');

        StorageService.set('bool_key', true);
        expect(StorageService.get('bool_key')).toBe(true);
    });

    it('remove deletes the key so subsequent get returns null', () => {
        StorageService.set('temp_key', { data: 123 });
        StorageService.remove('temp_key');
        expect(StorageService.get('temp_key')).toBeNull();
    });
});
