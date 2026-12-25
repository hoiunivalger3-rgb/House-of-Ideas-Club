import { useLayoutEffect, useRef, useState } from 'react'
import { PHONE } from '../lib/phone'
import { runClock } from './clock'
import { PLAYS } from './gate'
import { BRAIN, CIRCUIT, FRAME, HAND_L, HAND_R, KEYSTONE } from './mark'
import { fold, io, makeSheet, mix, out, paintFold, RATIO } from './paper'
import './intro.css'

/**
 * The opening, after the club's own line: "Turning your ideas into projects." A crumpled paper rolls in and opens.
 * A pencil draws the house on it. The drawing becomes the real thing and leaves the sheet, the sheet folds itself into a
 * plane, and the plane's flight opens the page.
 */
const START = 0.001 // the ball rolls in on the compositor, and rocks there, while the 3D world is made ready
const ROLLED = 900 // ms, as in intro.css
const OPENS = 0.02
const DRAW = 0.56
const DRAWN = 1.66
const REAL = 1.5 // colour is already rising as the last line is drawn
const FOLD = 2.06
const LEAVE = 2.66
const SWEEP = 3.06
const END = 3.99
const NIGHT = '#0b0812'
const C = { x: 70.4, y: 97.5 } // the middle of the whole mark, in its own units

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const pr = (t: number, a: number, b: number) => cl((t - a) / (b - a))
const TILT = -0.055

/** The outlines a hand would draw, in the order it would draw them. */
const LINES = [...split(FRAME), ...split(BRAIN[0].d), ...split(CIRCUIT[0].d), ...split(CIRCUIT[1].d), ...split(CIRCUIT[2].d), ...BRAIN.slice(1).map((b) => b.d), HAND_L, HAND_R, KEYSTONE]
function split(d: string) {
  return d.split(/(?=M)/).filter(Boolean)
}
const FILLS = [
  { d: FRAME, fill: '#7f11e0' },
  { d: HAND_L, fill: '#7f11e0' },
  { d: HAND_R, fill: '#7f11e0' },
  { d: KEYSTONE, fill: '#7f11e0' },
  ...BRAIN,
  { d: CIRCUIT[1].d, fill: CIRCUIT[1].fill },
  { d: CIRCUIT[2].d, fill: CIRCUIT[2].fill },
  // the spine goes last, over the roots of the others, as in the mark's own file
  { d: CIRCUIT[0].d, fill: '#ffd524' },
]

export function Intro() {
  const [on, setOn] = useState(PLAYS)
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!on) return
    const el = root.current!
    const canvas = el.querySelector<HTMLCanvasElement>('.p-stage')!
    const ball = el.querySelector<HTMLElement>('.p-ball')!
    const turn = el.querySelector<HTMLCanvasElement>('.p-turn')!
    const c = canvas.getContext('2d')!
    const sheet = makeSheet(PHONE ? 15 : 21)
    const fills = FILLS.map((f) => ({ p: new Path2D(f.d), fill: f.fill }))
    const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    const lines = LINES.map((d) => {
      ruler.setAttribute('d', d)
      return { p: new Path2D(d), l: ruler.getTotalLength() }
    })
    const all = lines.reduce((n, x) => n + x.l ** 0.6, 0)
    let gone = 0
    // each line takes the time its length asks for, and the next begins before it ends
    const when = lines.map((x) => {
      const a = gone / all
      gone += x.l ** 0.6
      return [a * 0.86, a * 0.86 + (x.l ** 0.6 / all) * 0.86 + 0.14] as const
    })

    let w = 0
    let h = 0
    let dpr = 1
    let size = 1 // the sheet's width
    let u = 1 // one unit of the mark
    let cx = 0
    let cy = 0
    let open: HTMLCanvasElement | null = null // the open sheet, painted once
    const layout = () => {
      w = el.clientWidth
      h = el.clientHeight
      dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      size = Math.max(1, Math.min((h * 0.74) / RATIO, w * 0.8, 560))
      u = (size * RATIO * 0.7) / 195
      cx = w / 2
      cy = h / 2
      open = null
      // the same ball the sheet opens from, as a picture the compositor can roll by itself
      const box = size * 0.5
      turn.width = turn.height = Math.round(box * dpr)
      turn.style.width = turn.style.height = `${box}px`
      const b = turn.getContext('2d')!
      b.setTransform(dpr, 0, 0, dpr, (box / 2) * dpr, (box / 2) * dpr)
      sheet(b, 0, 0, size)
      el.style.setProperty('--box', `${box}px`)
      el.style.setProperty('--far', `${-(w / 2 + box)}px`)
    }
    layout()
    const born = performance.now()
    let held = 0 // how far the ball was turned when it began to open

    const still = () => {
      if (open) return open
      open = document.createElement('canvas')
      open.width = Math.ceil(size * 1.06 * dpr)
      open.height = Math.ceil(size * RATIO * 1.06 * dpr)
      const o = open.getContext('2d')!
      o.scale(dpr, dpr)
      o.translate(size * 0.53, size * RATIO * 0.53)
      sheet(o, 1, 0, size)
      return open
    }

    let rehearsing = false
    const draw = (t: number) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, w, h)
      c.fillStyle = NIGHT
      c.fillRect(0, 0, w, h)

      const opening = pr(t, OPENS, OPENS + 0.72)
      const real = pr(t, REAL, REAL + 0.5)
      const lift = out(pr(t, REAL + 0.12, REAL + 0.62))
      const away = pr(t, LEAVE, SWEEP - 0.04)

      // a pool of lamp light on the desk
      const lamp = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.55)
      const glow = 0.75
      lamp.addColorStop(0, `rgba(80, 38, 123, ${glow})`)
      lamp.addColorStop(1, 'rgba(80, 38, 123, 0)')
      c.fillStyle = lamp
      c.fillRect(0, 0, w, h)

      if (t <= START) return
      if (!rehearsing && ball.style.opacity !== '0') {
        const m = new DOMMatrix(getComputedStyle(turn).transform)
        held = Math.atan2(m.b, m.a)
        ball.style.opacity = '0'
        el.style.background = 'none'
      }

      // the sheet
      const k = (t - FOLD) / 0.2 // three folds
      if (t < FOLD + 0.01) {
        const tilt = mix(0, TILT, io(opening))
        c.save()
        c.translate(cx, cy)
        c.rotate(tilt + held * (1 - io(pr(opening, 0, 0.6))))
        const s = size * mix(1, 1 + 0.035 * Math.sin(Math.PI * pr(t, OPENS + 0.45, OPENS + 0.85)), 1)
        c.shadowColor = 'transparent'
        // its shadow on the desk
        c.save()
        c.filter = PHONE ? 'none' : `blur(${mix(10, 22, opening)}px)`
        c.fillStyle = `rgba(4, 1, 8, ${PHONE ? 0.3 : 0.55})`
        c.beginPath()
        if (opening < 0.35) c.ellipse(size * 0.03, size * 0.06, size * 0.19, size * 0.17, 0, 0, Math.PI * 2)
        else {
          const g = io(pr(opening, 0.35, 1))
          c.rect(-size * mix(0.2, 0.48, g) + 10, -size * RATIO * mix(0.2, 0.48, g) + 18, size * mix(0.4, 0.98, g), size * RATIO * mix(0.4, 0.98, g))
        }
        c.fill()
        c.restore()
        if (opening >= 1) c.drawImage(still(), -size * 0.53, -size * RATIO * 0.53, size * 1.06, size * RATIO * 1.06)
        else sheet(c, opening, 0, s)
        c.restore()
      } else if (t < SWEEP) {
        // it folds behind the mark, then slips away to the left to take its run
        const g = io(away)
        const f = cl(k, 0, 3)
        c.save()
        c.translate(cx - (w / 2 + size) * g, cy + mix(0, h * 0.16, g) - Math.sin(away * Math.PI) * h * 0.1)
        paintFold(c, fold(f), size * mix(1, 0.62, io(pr(f, 1.6, 3))), mix(TILT, -Math.PI / 2 - 0.25, io(pr(t, LEAVE - 0.16, LEAVE + 0.2))), 0.5 * io(pr(f, 2, 3)), 0.35 * io(pr(f, 2, 3)))
        // the creases press out as the first fold begins
        const worn = 1 - pr(t, FOLD, FOLD + 0.12)
        if (worn > 0) {
          c.globalAlpha = worn
          c.rotate(TILT)
          c.beginPath()
          c.moveTo(0, (-size * RATIO) / 2)
          c.lineTo(size / 2, (-size * RATIO) / 2 + size / 2)
          c.lineTo(size / 2, (size * RATIO) / 2)
          c.lineTo(-size / 2, (size * RATIO) / 2)
          c.lineTo(-size / 2, (-size * RATIO) / 2 + size / 2)
          c.closePath()
          c.clip()
          c.drawImage(still(), -size * 0.53, -size * RATIO * 0.53, size * 1.06, size * RATIO * 1.06)
        }
        c.restore()
      }

      // the mark: pencil first, then the thing itself
      const sketch = pr(t, DRAW, DRAWN)
      const swell = mix(1, 1.05, lift) + 0.035 * Math.sin(Math.PI * pr(t, REAL + 0.1, REAL + 0.5))
      if (sketch > 0) {
        c.save()
        c.translate(cx, cy - 8 * lift)
        c.rotate(mix(TILT, 0, lift))
        c.scale(u * swell, u * swell)
        c.translate(-C.x, -C.y)
        const pencil = 1 - pr(t, REAL + 0.18, REAL + 0.42)
        if (pencil > 0) {
          c.lineCap = c.lineJoin = 'round'
          for (const pass of [0, 1]) {
            c.save()
            // a second, lighter line that never quite lands on the first
            if (pass) {
              c.translate(0.7, -0.5)
              c.translate(C.x, C.y)
              c.rotate(0.008)
              c.scale(1.006, 0.996)
              c.translate(-C.x, -C.y)
            }
            c.strokeStyle = pass ? 'rgba(58, 44, 84, 0.34)' : 'rgba(44, 32, 68, 0.86)'
            c.lineWidth = pass ? 0.7 : 0.95
            c.globalAlpha = pencil
            lines.forEach((l, i) => {
              const p = io(pr(sketch - pass * 0.03, when[i][0], when[i][1]))
              if (p <= 0) return
              c.setLineDash(p < 1 ? [l.l * p, l.l * 2] : [])
              c.stroke(l.p)
            })
            c.restore()
          }
        }
        if (real > 0) {
          // colour rises from the hands to the roof
          c.save()
          c.beginPath()
          const top = mix(197, -14, 1 - (1 - real) ** 1.7)
          c.moveTo(-20, top + 7)
          c.bezierCurveTo(30, top - 9, 100, top + 16, 165, top)
          c.lineTo(165, 220)
          c.lineTo(-20, 220)
          c.closePath()
          c.clip()
          // it stands off the sheet: a shadow while there is a sheet to fall on
          const drop = lift * (1 - pr(t, FOLD, FOLD + 0.25))
          if (drop > 0) {
            c.save()
            c.translate(3 * drop, 4.5 * drop)
            c.fillStyle = `rgba(40, 14, 70, ${0.2 * drop})`
            fills.forEach((f) => c.fill(f.p))
            c.restore()
          }
          fills.forEach((f) => {
            c.fillStyle = f.fill
            c.fill(f.p)
          })
          c.restore()
        }
        c.restore()
      }

      // the flight: everything the plane has passed is the page
      if (t >= SWEEP) {
        const p = pr(t, SWEEP, END - 0.05)
        const lean = 0.62
        const px = mix(-size * 0.5, w + lean * h * 1.15 + size * 0.4, p ** 1.25)
        const py = mix(h * 0.7, h * 0.3, Math.min(1, px / w)) - Math.sin(cl(px / w) * Math.PI) * h * 0.06
        const edge = (y: number) => px - size * 0.1 - lean * Math.sqrt((y - py) ** 2 + (h * 0.06) ** 2) + lean * h * 0.06
        const wake = () => {
          c.beginPath()
          c.moveTo(edge(-20), -20)
          for (let y = 0; y <= h + 40; y += 20) c.lineTo(edge(y), y)
        }
        wake()
        c.lineTo(-w, h + 40)
        c.lineTo(-w, -20)
        c.closePath()
        c.save()
        c.globalCompositeOperation = 'destination-out'
        c.fillStyle = '#000'
        c.fill()
        c.restore()
        wake()
        c.strokeStyle = '#ffd524'
        c.lineWidth = 3
        c.lineJoin = 'round'
        c.stroke()
        c.save()
        c.translate(px, py)
        paintFold(c, fold(3), size * 0.78, Math.PI / 2 - 0.3 + 0.25 * p, 0.55 - 0.5 * p, 0.3)
        c.restore()
      }
    }

    const clock = runClock({ stand: START, go: () => performance.now() - born > ROLLED, openAt: SWEEP - 0.12, end: END, draw, done: () => setOn(false) })
    const resize = () => {
      layout()
      draw(clock.now())
    }
    // its own box, not the window: a page opened in a hidden pane starts with no size at all
    const watch = new ResizeObserver(resize)
    watch.observe(el)
    // everything that costs the browser a first time is drawn once under the ball, before anyone is looking
    rehearsing = true
    for (const t of [OPENS + 0.1, OPENS + 0.5, DRAW + 0.6, REAL + 0.4, FOLD + 0.1, SWEEP + 0.3]) draw(t)
    rehearsing = false
    draw(0)
    return () => {
      watch.disconnect()
      clock.stop()
    }
  }, [on])

  if (!on) return null
  return (
    <div className="intro" ref={root} aria-hidden="true">
      <canvas className="p-stage" />
      <div className="p-ball">
        <div className="p-hop">
          <canvas className="p-turn" />
        </div>
      </div>
    </div>
  )
}
