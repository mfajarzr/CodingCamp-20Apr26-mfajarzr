/**
 * renderTime — formats a seconds value as a zero-padded "MM:SS" string.
 *
 * @param {number} seconds - integer in [0, 1500]
 * @returns {string} e.g. "25:00", "01:30", "00:00"
 */
export function renderTime(seconds) {
    const mm = Math.floor(seconds / 60);
    const ss = seconds % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}
