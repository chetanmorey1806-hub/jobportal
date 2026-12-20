// Tiny phone vibrations (Android; iPhones ignore them). Never throws.
const PATTERNS = { tap: 8, save: 15, success: [20, 60, 30], error: [40, 40, 40] };

export function buzz(kind = 'tap') {
  try { navigator.vibrate?.(PATTERNS[kind] ?? kind); } catch { /* not allowed here */ }
}
