/**
 * A Cloudinary delivery URL resized and re-encoded for the screen (`f_auto,q_auto,w_…`), the way Micro Club's
 * `src/lib/cloudinary.ts` serves its photos. Other URLs pass through untouched.
 */
export function cld(src: string | null | undefined, width: number) {
  if (!src) return ''
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src
  const [head, tail] = src.split('/upload/')
  const clean = tail.replace(/^(?:[a-z]_[^/]+,?)+\//, '')
  return `${head}/upload/f_auto,q_auto,c_limit,w_${width}/${clean}`
}

export const srcSet = (src: string, widths: number[]) => widths.map((w) => `${cld(src, w)} ${w}w`).join(', ')

/** A square face-centered Cloudinary crop for member portraits; other URLs pass through untouched. */
export function cldPortrait(src: string | null | undefined, size = 480) {
  if (!src) return ''
  if (!src.includes('res.cloudinary.com') || !src.includes('/upload/')) return src
  const [head, tail] = src.split('/upload/')
  const clean = tail.replace(/^(?:[a-z]_[^/]+,?)+\//, '')
  return `${head}/upload/f_auto,q_auto,c_fill,g_face,w_${size},h_${size}/${clean}`
}
