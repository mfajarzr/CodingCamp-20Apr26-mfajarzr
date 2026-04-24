/**
 * getGreeting — derives a time-of-day greeting from the local hour.
 *
 * Hour ranges:
 *   05–11 → "Good morning"
 *   12–17 → "Good afternoon"
 *   18–21 → "Good evening"
 *   22–04 → "Good night"
 *
 * @param {number} hour - integer in [0, 23]
 * @returns {string}
 */
export function getGreeting(hour) {
    if (hour >= 5 && hour <= 11) return 'Good morning';
    if (hour >= 12 && hour <= 17) return 'Good afternoon';
    if (hour >= 18 && hour <= 21) return 'Good evening';
    return 'Good night';
}
