/*
 * Whose turn it is to choose, remembered on this device: whoever loses a flip
 * goes first next time. Storage can be unavailable (private mode, blocked
 * cookies), in which case every round is simply a fresh coin flip.
 */
const STORAGE_KEY = 'psn-picker-next-turn';

/** The player key owed the next turn, or null when nobody is. */
export function readNextTurn(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Remember who goes first next time. */
export function saveNextTurn(playerKey: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, playerKey);
  } catch {
    // Not remembered; the next round falls back to a flip.
  }
}
