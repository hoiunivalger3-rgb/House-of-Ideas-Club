import { PHONE } from '../lib/phone'
import { stopScroll } from '../scroll/smooth'
import { world } from '../world/store'
import { built, markSeen, open } from './gate'

/**
 * The time an intro runs on. A slow frame slows it instead of cutting a piece out of it; it starts once the page has
 * done its first work; it stands still at `stand` while the 3D world is made ready; a tap or a key hurries it; and
 * whatever happens the page is never kept behind it. `go` can hold it a little longer at `stand`. Returns its stop.
 */
export function runClock(o: { stand: number; openAt: number; end: number; ready?: () => boolean; go?: () => boolean; draw: (t: number) => void; done: () => void }) {
  markSeen()
  // development only: `?intro=1.2` holds the intro at that second
  const still = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('intro')) : 0
  const lock = requestAnimationFrame(() => stopScroll(true))
  let over = false
  let now = 0
  let last = 0
  let rate = 1
  let calm = 0
  let heavy = 0
  let stood = 0
  let ready = false
  const born = performance.now()
  const finish = () => {
    if (over) return
    over = true
    open()
    built.happen()
    stopScroll(false)
    o.done()
  }
  // a drawing that fails must not leave the page shut behind it
  const draw = (t: number) => {
    try {
      o.draw(t)
    } catch (e) {
      console.warn('House of Ideas: the intro failed, opening the page.', e)
      finish()
    }
  }
  let raf = requestAnimationFrame(function step(t) {
    const gap = last ? t - last : 99
    last = t
    calm = gap < 30 ? calm + 1 : 0
    // one slow frame is waited for; a device that is always slow keeps the time instead, and skips
    heavy = gap > 45 ? heavy + 1 : 0
    const started = now > 0 || (calm > 3 && (o.ready?.() ?? true)) || t - born > 1500
    let next = now + (started ? Math.min(gap / 1000, heavy > 4 ? 0.25 : 1 / 24) * rate : 0)
    if (next >= o.stand && !still && !ready) {
      if (!stood) {
        stood = t
        now = o.stand
        draw(now)
        if (!PHONE) built.happen()
      }
      // phones draw the world in a worker, and a page without a world has nothing to wait for
      ready = (o.go?.() ?? true) && (PHONE || !document.documentElement.classList.contains('w-on') || (world.warm && calm > 6) || t - stood > 2200)
      if (!ready) next = o.stand
    }
    if (still > 0 || next !== now) {
      now = still > 0 ? still : next
      draw(now)
    }
    if (now >= o.openAt) open()
    if (now >= o.end && !still) finish()
    if (!over) raf = requestAnimationFrame(step)
  })
  const hurry = () => (rate = 3.5)
  addEventListener('pointerdown', hurry)
  addEventListener('keydown', hurry)
  const guard = setTimeout(finish, still > 0 ? 1e8 : 12000)
  return {
    now: () => now,
    stop() {
      over = true
      cancelAnimationFrame(raf)
      cancelAnimationFrame(lock)
      clearTimeout(guard)
      removeEventListener('pointerdown', hurry)
      removeEventListener('keydown', hurry)
      stopScroll(false)
    },
  }
}
