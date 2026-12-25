/**
 * A sheet of paper, drawn on a 2D canvas from real folded geometry: a creased mesh that goes from a crumpled ball to an
 * open sheet, then the folds of a paper plane. Every face is lit by its own angle, which is what makes it read as paper.
 */
export type V = [number, number, number]
export const RATIO = 1.32 // the sheet's height for a width of 1

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
const lerp = (a: V, b: V, p: number): V => [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)]
export const io = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2)
export const out = (p: number) => 1 - (1 - p) ** 3
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

const LIGHT = ((v: V) => {
  const l = Math.hypot(...v)
  return v.map((x) => x / l) as V
})([-0.42, -0.62, 0.66])
/** The colour of a face from its angle to the light. `soft` flattens the contrast of a sheet that is nearly smooth. */
export function shade(a: V, b: V, c: V, soft = 1) {
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]
  const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]
  let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
  const l = Math.hypot(nx, ny, nz) || 1
  if (nz < 0) (nx = -nx), (ny = -ny), (nz = -nz)
  const d = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / l
  const k = cl(0.975 + (d - LIGHT[2]) * 0.62 * soft, 0.2, 1.03)
  // the shadow side of paper in this night is violet, not grey
  const r = 248 * k, g = 243 * k ** 1.12, bl = 238 * k ** 0.9
  return `rgb(${Math.min(255, r) | 0},${Math.min(255, g) | 0},${Math.min(255, bl + 6 * (1 - k)) | 0})`
}

/** The creased sheet. `cols` sets how fine its creases are. */
export function makeSheet(cols: number) {
  const rows = Math.round(cols * RATIO)
  const flat: V[] = []
  const ball: V[] = []
  const half: V[] = []
  const lag: number[] = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const k = j * (cols + 1) + i
      const rim = i === 0 || j === 0 || i === cols || j === rows
      const u = i / cols - 0.5 + (rim ? 0 : (rnd(k) - 0.5) * 0.75) / cols
      const v = (j / rows - 0.5 + (rim ? 0 : (rnd(k + 999) - 0.5) * 0.75) / rows) * RATIO
      // creases: ridges that cross the sheet at a few angles
      let z = 0
      for (let f = 0; f < 7; f++) {
        const a = rnd(f + 40) * Math.PI
        const q = (u * Math.cos(a) + v * Math.sin(a)) * (4.5 + rnd(f + 50) * 6) + rnd(f + 60)
        z += (Math.abs((q % 1 + 1) % 1 - 0.5) - 0.25) * (0.5 + rnd(f + 70) * 0.5)
      }
      z += (rnd(k + 77) - 0.5) * 0.35
      flat.push([u, v, z * 0.0065])
      half.push([u * 0.7 + Math.sin(v * 9 + 1) * 0.05, v * 0.66 + Math.sin(u * 8) * 0.05, z * 0.15])
      // the ball: the sheet wound on itself, pushed out to a rough sphere
      const x = Math.sin(u * 11.3 + 1.2) + Math.sin(v * 8.7 + u * 5.1) * 0.9 + (rnd(k + 5) - 0.5) * 0.9
      const y = Math.sin(v * 10.1 + 0.4) + Math.sin(u * 9.3 - v * 4.7 + 2.2) * 0.9 + (rnd(k + 6) - 0.5) * 0.9
      const w = Math.cos(u * 7.9 + v * 9.7 + 0.7) + Math.cos(v * 6.1 - u * 10.3) * 0.9 + (rnd(k + 7) - 0.5) * 0.9
      const l = Math.hypot(x, y, w) || 1
      const r = 0.205 * (0.8 + 0.2 * rnd(k + 8)) * Math.min(1, l) ** 0.4
      ball.push([(x / l) * r, (y / l) * r, (w / l) * r])
      lag.push(cl(Math.hypot(u, v / RATIO) * 0.55 + rnd(k + 9) * 0.1) * 0.42)
    }
  const faces: [number, number, number][] = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i, b = a + 1, d = a + cols + 1, e = d + 1
      if (rnd(a + 300) > 0.5) faces.push([a, b, e], [a, e, d])
      else faces.push([a, b, d], [b, e, d])
    }

  /** Paints the sheet, `flatness` 0 a ball to 1 open, `spin` the ball's roll, at a width of `size` pixels round 0, 0. */
  return (c: CanvasRenderingContext2D, flatness: number, spin: number, size: number) => {
    const roll = spin * (1 - io(cl(flatness * 1.6)))
    const cs = Math.cos(roll), sn = Math.sin(roll)
    const tip = roll * 0.35
    const ct = Math.cos(tip), st = Math.sin(tip)
    const at = flat.map((f, k): V => {
      const p = cl((flatness - lag[k]) / 0.58)
      const e = io(p)
      const q = lerp(lerp(ball[k], half[k], e), lerp(half[k], f, e), e)
      const y1 = q[1] * ct - q[2] * st
      const z1 = q[1] * st + q[2] * ct
      return [q[0] * cs - y1 * sn, q[0] * sn + y1 * cs, z1]
    })
    const order = faces.map((f) => ({ f, z: at[f[0]][2] + at[f[1]][2] + at[f[2]][2] })).sort((a, b) => a.z - b.z)
    c.lineJoin = 'round'
    c.lineWidth = 0.8
    for (const { f } of order) {
      const a = at[f[0]], b = at[f[1]], d = at[f[2]]
      c.beginPath()
      c.moveTo(a[0] * size, a[1] * size)
      c.lineTo(b[0] * size, b[1] * size)
      c.lineTo(d[0] * size, d[1] * size)
      c.closePath()
      c.fillStyle = c.strokeStyle = shade(a, b, d)
      c.fill()
      c.stroke()
    }
  }
}

/** Turns a point about the line through `o` along `d` (unit, in the sheet's plane). */
function hinge(p: V, o: V, d: V, a: number): V {
  const x = p[0] - o[0], y = p[1] - o[1], z = p[2] - o[2]
  const cs = Math.cos(a), sn = Math.sin(a), k = (d[0] * x + d[1] * y + d[2] * z) * (1 - cs)
  return [
    o[0] + x * cs + (d[1] * z - d[2] * y) * sn + d[0] * k,
    o[1] + y * cs + (d[2] * x - d[0] * z) * sn + d[1] * k,
    o[2] + z * cs + (d[0] * y - d[1] * x) * sn + d[2] * k,
  ]
}
type Face = { v: V[]; lift: number }
const T = -RATIO / 2
const B = RATIO / 2
const T8 = Math.tan(Math.PI / 8)
/**
 * The folds of a dart, `k` 0 to 3: the top corners to the middle (the sheet is a small house), the slopes to the middle
 * again, then the keel drops and the wings stay. The nose points up, at 0, `T`.
 */
export function fold(k: number): Face[] {
  const a = io(cl(k)) * Math.PI
  const b = io(cl(k - 1)) * Math.PI
  const e = io(cl(k - 2))
  const nose: V = [0, T, 0]
  const out: Face[] = []
  if (k <= 2) {
    const yb = T + 0.5 / T8 // where the second crease leaves the sheet's side
    for (const s of [-1, 1]) {
      const d1: V = [s * Math.SQRT1_2, Math.SQRT1_2, 0]
      const d2: V = [s * Math.sin(Math.PI / 8), Math.cos(Math.PI / 8), 0]
      const second = (p: V) => (b > 0 ? hinge(p, nose, d2, s * b) : p)
      out.push({ v: [nose, [s * 0.5, yb, 0], [s * 0.5, B, 0], [0, B, 0]], lift: 0 })
      out.push({ v: [nose, [s * 0.5, T + 0.5, 0] as V, [s * 0.5, yb, 0] as V].map(second), lift: b > Math.PI / 2 ? 2 : 0 })
      const corner = hinge([s * 0.5, T, 0], nose, d1, s * a)
      out.push({ v: [nose, corner, [s * 0.5, T + 0.5, 0] as V].map(second), lift: b > Math.PI / 2 ? 1 : 1.5 })
    }
    return out
  }
  const keel = 0.3 * e
  const root = mix(0.2, 0.035, e)
  const wing = mix(0.5, 0.46, e)
  for (const s of [-1, 1]) {
    out.push({ v: [nose, [s * root, B, 0], [0, B, -keel]], lift: 0 })
    out.push({ v: [nose, [s * wing, B, 0.1 * e], [s * root, B, 0]], lift: 1 })
  }
  return out
}

/** Paints folded faces turned in space: `yaw` on the page, `bank` about the plane's length, `pitch` nose to viewer. */
export function paintFold(c: CanvasRenderingContext2D, faces: Face[], size: number, yaw = 0, bank = 0, pitch = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cb = Math.cos(bank), sb = Math.sin(bank), cp = Math.cos(pitch), sp = Math.sin(pitch)
  const turned = faces.map((f) => {
    const v = f.v.map((p): V => {
      const x = p[0] * cb + p[2] * sb
      let z = -p[0] * sb + p[2] * cb
      const y = p[1] * cp - z * sp
      z = p[1] * sp + z * cp
      return [x * cy - y * sy, x * sy + y * cy, z]
    })
    return { v, z: v.reduce((n, p) => n + p[2], 0) / v.length + f.lift * 0.002 }
  })
  turned.sort((a, b) => a.z - b.z)
  c.lineJoin = 'round'
  for (const { v } of turned) {
    c.beginPath()
    v.forEach((p, i) => (i ? c.lineTo(p[0] * size, p[1] * size) : c.moveTo(p[0] * size, p[1] * size)))
    c.closePath()
    c.fillStyle = shade(v[0], v[1], v[2], 0.62)
    c.fill()
    c.lineWidth = 1
    c.strokeStyle = 'rgba(70, 40, 110, 0.28)'
    c.stroke()
  }
}
