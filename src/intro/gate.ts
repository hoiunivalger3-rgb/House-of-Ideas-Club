import { world } from '../world/store'

/**
 * Whether the intro plays, decided once before first paint: the first page of a visit, and not for someone whose system
 * asks for less motion. `?intro` in the address always plays it, for checks.
 */
const KEY = 'hoi-intro'

function decide() {
  if (new URLSearchParams(location.search).has('intro')) return true
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return sessionStorage.getItem(KEY) !== '1'
  } catch {
    return false
  }
}

export const PLAYS = decide()

/** Something that happens once; without an intro it has already happened. */
function moment() {
  let past = !PLAYS
  const waiting = new Set<() => void>()
  return {
    happen() {
      if (past) return
      past = true
      waiting.forEach((f) => f())
      waiting.clear()
    },
    /** Runs `cb` when it happens, or at once if it has. Returns its cancel. */
    on(cb: () => void) {
      if (past) {
        cb()
        return () => {}
      }
      waiting.add(cb)
      return () => void waiting.delete(cb)
    },
  }
}
/**
 * The logo stands complete and still. The 3D world is mounted now and not before: compiling it holds the main thread,
 * which nobody sees while nothing moves. On phones it is mounted once the intro has gone.
 */
export const built = moment()
/** The house begins to open: the page underneath starts its own entrance. */
export const opened = moment()
// the points wait behind the intro and stream in as the house opens
world.hold = PLAYS

export function markSeen() {
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    /* private mode: it simply plays again */
  }
}

export function open() {
  world.hold = false
  opened.happen()
}
