import gsap from 'gsap'
import { useLayoutEffect, useRef, useState } from 'react'
import { CLUB } from '../config'
import { runClock } from './clock'
import { PLAYS } from './gate'
import { BRAIN, CIRCUIT, FRAME, HAND_L, HAND_R, KEYSTONE } from './mark'
import './intro.css'

/**
 * The opening. An idea drops in, stands up as the logo's spine and branches: neurons to the left, circuits to the
 * right. The house is drawn around it, its base closes, the name rises. Then the bulb lights, grows, and the page is
 * entered through the shape of the house. Everything is the club's own mark, piece by piece.
 *
 * It lies over the page and never touches it: a night plate and a gold plate, each with a house-shaped opening.
 */
const START = 0.001 // the idea has landed, and glows on the compositor while the 3D world is made ready
const LANDED = 650 // ms, as in intro.css
const LIT = 1.75
const GO = LIT + 0.4
const END = GO + 1.12
const C = { x: 70.4, y: 73 } // the centre of the house, in the mark's own units
const FAR = 'M-4000 -4000H4200V4200H-4000Z'
const SPINE = { x: 67.4, y: 20, w: 6.5, h: 113 }
/** The frame's outer line, and the inside of the house: the shape the page is entered through. */
const [OUTER, HOUSE] = FRAME.split(/(?=M)/)

/** The five circuits, top to bottom: which path each belongs to, the band it lies in, and the node it ends in. */
const RAYS = [
  { of: 0, y: 30, h: 25, x: 94.6, cy: 39.5 },
  { of: 1, y: 45, h: 25, x: 115, cy: 57.7 },
  { of: 0, y: 70, h: 15, x: 117.6, cy: 77.4 },
  { of: 2, y: 86, h: 20, x: 115, cy: 97.2 },
  { of: 0, y: 99, h: 24, x: 101.9, cy: 115.4 },
]
const LATER = [0.16, 0.08, 0, 0.08, 0.16]

const cmds = [...HOUSE.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)].map((m) => [m[1], (m[2].match(/-?\d*\.?\d+/g) ?? []).map(Number)] as const)
/** The inside of the house at a given scale, as a path. */
function house(s: number) {
  const x = (v: number) => (C.x + (v - C.x) * s).toFixed(2)
  const y = (v: number) => (C.y + (v - C.y) * s).toFixed(2)
  return cmds.map(([c, n]) => c + (c === 'H' ? n.map(x) : c === 'V' ? n.map(y) : n.map((v, i) => (i % 2 ? y(v) : x(v)))).join(' ')).join('')
}

export function Intro() {
  const [on, setOn] = useState(PLAYS)
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!on) return
    const el = root.current!
    const $ = (s: string) => el.querySelector<SVGElement>(s)!
    const all = (s: string) => el.querySelectorAll<SVGElement>(s)
    const born = performance.now()

    // the mark's size and place, in pixels; the name sits under it
    let reach = 10
    const layout = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      const tall = Math.max(1, Math.min(h * 0.5, w * 0.86, 500))
      const unit = tall / 195
      const cx = w / 2
      const cy = h / 2 - tall * 0.05 - (97.5 - C.y) * unit
      $('.i-place').setAttribute('transform', `translate(${cx - C.x * unit} ${cy - C.y * unit}) scale(${unit})`)
      el.style.setProperty('--name-y', `${cy + (195 - C.y) * unit + Math.max(18, tall * 0.07)}px`)
      el.style.setProperty('--dot-x', `${cx + (SPINE.x + SPINE.w / 2 - C.x) * unit}px`)
      el.style.setProperty('--dot-y', `${cy + (SPINE.y + SPINE.w / 2 - C.y) * unit}px`)
      el.style.setProperty('--dot', `${SPINE.w * unit}px`)
      // far enough for the house's narrowest reach to clear the farthest corner
      reach = Math.hypot(w / 2, Math.max(cy, h - cy)) / (52 * unit)
    }
    layout()
    const watch = new ResizeObserver(layout)
    watch.observe(el)

    const s = { grow: 0, hole: 0 }
    const night = $('.i-night')
    const gold = $('.i-gold')
    const mark = $('.i-mark')
    const paint = () => {
      const grow = 1 + (reach * 1.25 - 1) * s.grow
      const hole = reach * 1.12 * s.hole
      night.setAttribute('d', FAR + house(grow))
      gold.setAttribute('d', FAR + (hole > 0.002 ? house(hole) : ''))
      mark.setAttribute('transform', `translate(${C.x} ${C.y}) scale(${grow}) translate(${-C.x} ${-C.y})`)
    }
    paint()

    const tl = gsap.timeline({ paused: true })
    const add = (t: string, a: gsap.TweenVars, b: gsap.TweenVars, at: number) => tl.fromTo(all(t), a, b, at)

    // the idea stands up as the spine
    tl.set(el.querySelector('.i-dot'), { opacity: 0 }, 0.02).set(all('.i-spine-shape'), { opacity: 1 }, 0.02)
    add('.i-spine', { attr: { height: SPINE.w } }, { attr: { height: SPINE.h }, duration: 0.55, ease: 'expo.out' }, 0.02)
    // neurons to the left, circuits to the right
    all('.i-left').forEach((r, i) => tl.fromTo(r, { attr: { x: 67.5, width: 0 } }, { attr: { x: 12, width: 55.5 }, duration: 0.7, ease: 'power3.out' }, 0.16 + i * 0.05))
    all('.i-right').forEach((r, i) => tl.fromTo(r, { attr: { width: 0 } }, { attr: { width: RAYS[i].x - 77 }, duration: 0.55, ease: 'power3.out' }, 0.18 + LATER[i]))
    all('.i-node').forEach((n, i) => tl.fromTo(n, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'back.out(2.2)' }, 0.46 + LATER[i]))
    tl.set(all('.i-right'), { attr: { width: 52 } }, 1.19)
    // the house goes up around it, from its foot to its roof, and the base closes
    const wall = { p: 0 }
    const line = $('.i-wall')
    tl.to(wall, { p: 0.5, duration: 0.85, ease: 'power2.inOut', onUpdate: () => line.setAttribute('stroke-dasharray', `${wall.p} ${1 - 2 * wall.p} ${wall.p + 0.001} 1`) }, 0.39)
    add('.i-hand-l', { x: -34, y: 26, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.55, ease: 'expo.out' }, 0.79)
    add('.i-hand-r', { x: 34, y: 26, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.55, ease: 'expo.out' }, 0.79)
    add('.i-key', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' }, 0.94)
    add('.i-name b', { yPercent: 112 }, { yPercent: 0, duration: 0.65, ease: 'power4.out', stagger: 0.026 }, 0.74)

    // the bulb lights
    tl.set(all('.i-gold'), { opacity: 1 }, LIT)
      .set(all('.i-dark'), { opacity: 0.55 }, LIT)
      .set(all('.i-dark'), { opacity: 0.9 }, LIT + 0.06)
      .to(all('.i-dark'), { opacity: 0, duration: 0.16, ease: 'power2.out' }, LIT + 0.13)
      .to(all('.i-thought'), { fill: '#4a0a86', duration: 0.16, ease: 'none' }, LIT + 0.13)
      .to(all('.i-name b'), { yPercent: -112, duration: 0.4, ease: 'power3.in', stagger: 0.012 }, LIT + 0.1)
    // and the house opens
    tl.to(s, { grow: 1, duration: 1.05, ease: 'power3.inOut' }, GO)
      .to(s, { hole: 1, duration: 0.95, ease: 'power3.inOut' }, GO + 0.17)
      .to(all('.i-thoughts'), { opacity: 0, duration: 0.22, ease: 'none' }, GO + 0.32)

    const clock = runClock({
      stand: START,
      go: () => performance.now() - born > LANDED,
      openAt: GO + 0.4,
      end: END,
      draw: (t) => {
        tl.time(t)
        if (s.grow > 0) paint()
      },
      done: () => setOn(false),
    })
    return () => {
      watch.disconnect()
      clock.stop()
      tl.kill()
    }
  }, [on])

  if (!on) return null
  return (
    <div className="intro" ref={root} aria-hidden="true">
      <svg className="i-stage" width="100%" height="100%">
        <defs>
          <clipPath id="i-c-spine"><rect className="i-spine" x={SPINE.x} y={SPINE.y} width={SPINE.w} height="0" /></clipPath>
          {BRAIN.map((_, i) => <clipPath key={i} id={`i-c-l${i}`}><rect className="i-left" x="67.5" y="15" width="0" height="115" /></clipPath>)}
          {RAYS.map((r, i) => <clipPath key={i} id={`i-c-r${i}`}><rect className="i-right" x="73.6" y={r.y} width="0" height={r.h} /></clipPath>)}
          <mask id="i-m-wall" maskUnits="userSpaceOnUse" x="-10" y="-10" width="162" height="170">
            <path className="i-wall" d={OUTER} pathLength="1" fill="none" stroke="#fff" strokeWidth="19" strokeDasharray="0 1" />
          </mask>
        </defs>
        <g className="i-place">
          <path className="i-gold" fillRule="evenodd" fill="#ffd524" opacity="0" />
          <path className="i-dark" d={HOUSE} fill="#0b0812" />
          <path className="i-night" fillRule="evenodd" fill="#0b0812" />
          <g className="i-mark">
            <g className="i-thoughts">
              {BRAIN.map((b, i) => <path key={i} className="i-thought" d={b.d} fill={b.fill} clipPath={`url(#i-c-l${i})`} />)}
              {RAYS.map((r, i) => <path key={i} className="i-thought" d={CIRCUIT[r.of].d} fill={CIRCUIT[r.of].fill} clipPath={`url(#i-c-r${i})`} />)}
              {RAYS.map((r, i) => <circle key={i} className="i-node i-thought" cx={r.x} cy={r.cy} r="5.7" fill={CIRCUIT[r.of].fill} />)}
              <g clipPath="url(#i-c-spine)"><rect className="i-spine-shape i-thought" x={SPINE.x} y={SPINE.y} width={SPINE.w} height={SPINE.h} rx={SPINE.w / 2} fill="#ffd524" opacity="0" /></g>
            </g>
            <path d={FRAME} fill="#7f11e0" mask="url(#i-m-wall)" />
            <path className="i-hand-l" d={HAND_L} fill="#7f11e0" />
            <path className="i-hand-r" d={HAND_R} fill="#7f11e0" />
            <path className="i-key" d={KEYSTONE} fill="#7f11e0" />
          </g>
        </g>
      </svg>
      <div className="i-dot"><i /></div>
      <p className="i-name">
        {CLUB.name.split(' ').map((w) => (
          <span key={w}>{[...w].map((c, i) => <i key={i}><b>{c}</b></i>)}</span>
        ))}
      </p>
    </div>
  )
}
