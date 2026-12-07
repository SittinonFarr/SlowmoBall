/**
 * Best-time persistence (GDD §13): the survived-time record outlives the run.
 *
 * The prototype stores `slowmoball-best` in localStorage on death and reads
 * it back at boot, tolerating every failure mode (nothing stored, garbage
 * stored, storage refusing to answer — private mode, quota, blocked cookies).
 * The browser's `localStorage` satisfies the interface; tests inject fakes.
 */

/** The shared localStorage key — same one the frozen prototype used. */
export const BEST_KEY = 'slowmoball-best'

/** The narrow slice of `Storage` this module needs. */
export interface BestStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

/** Load the best survived time in seconds; 0 means "no best yet". */
export function loadBest(storage: BestStorage): number {
  try {
    const raw = storage.getItem(BEST_KEY)
    if (raw === null) return 0
    const parsed = Number(raw)
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0
  } catch {
    return 0 // storage unavailable — run without a best
  }
}

/** Persist the best on death. Never throws (prototype die() try/catch). */
export function saveBest(storage: BestStorage, seconds: number): void {
  try {
    storage.setItem(BEST_KEY, String(seconds))
  } catch {
    /* best not stored — the run just does not persist */
  }
}
