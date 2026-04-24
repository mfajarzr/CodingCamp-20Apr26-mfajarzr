// StorageService — thin localStorage wrapper with graceful degradation
export const StorageService = {
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage unavailable or quota exceeded — degrade silently
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // degrade silently
    }
  }
};
