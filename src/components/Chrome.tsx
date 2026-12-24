import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { CLUB, NAV, SOCIALS } from '../config'
import { cn } from '../lib/cn'
import { stopScroll, useWorld } from '../scroll/smooth'
import { world } from '../world/store'
import { LogoMark } from './Logo'

/**
 * The chrome. Micro Club's corner pair (site-menu: the toggle square beside the wordmark box, which folds to the mark
 * once the page scrolls, and a full-screen panel wiping in from the left edge) with VIC ENP's top-right call to act.
 */
export function Chrome() {
  const [open, setOpen] = useState(false)
  const folded = useWorld(() => world.hero > 0.35)
  const onPaper = useWorld(() => world.covered)
  const { pathname, hash } = useLocation()
  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    stopScroll(open)
    document.documentElement.classList.toggle('menu-open', open)
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open])

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <header className={cn('fixed top-0 right-0 left-0 z-[65] flex items-start justify-between p-[var(--edge)] pointer-events-none', onPaper && !open && 'text-ink')}>
        <div className="pointer-events-auto flex h-[var(--bar)] gap-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
            className={cn(
              'group grid w-[var(--bar)] place-items-center rounded-full border backdrop-blur-md transition-colors duration-500',
              onPaper && !open ? 'border-ink/15 bg-paper/80' : 'border-[var(--line)] bg-night/60',
            )}
          >
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span className={cn('absolute left-0 h-px w-5 bg-current transition-all duration-500 ease-[var(--ease-out-expo)]', open ? 'top-1.5 rotate-45' : 'top-0')} />
              <span className={cn('absolute left-0 h-px bg-current transition-all duration-500 ease-[var(--ease-out-expo)]', open ? 'top-1.5 w-5 -rotate-45' : 'top-3 w-3 group-hover:w-5')} />
            </span>
          </button>
          <Link
            to="/"
            aria-label={`${CLUB.name}, home`}
            className={cn(
              'flex items-center rounded-full text-white transition-[gap,padding,background-color] duration-700 ease-[var(--ease-out-expo)]',
              folded && !open ? 'gap-0 bg-transparent px-1.5' : 'gap-3 overflow-hidden bg-violet px-3.5',
            )}
          >
            <LogoMark
              className={cn(
                'w-auto transition-[height,filter] duration-700 ease-[var(--ease-out-expo)]',
                folded && !open
                  ? 'h-11 [filter:drop-shadow(0_2px_8px_rgb(0_0_0/0.35))] md:h-12'
                  : 'h-9 [filter:drop-shadow(0_0_6px_rgb(0_0_0/0.35))_brightness(1.15)]',
              )}
            />
            <span
              className={cn(
                'grid min-w-0 font-display text-[19px] leading-none font-light tracking-[-0.02em] whitespace-nowrap uppercase transition-[grid-template-columns,opacity] duration-700 ease-[var(--ease-out-expo)]',
                folded && !open ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr] opacity-100',
              )}
            >
              <span className={cn('overflow-hidden transition-[padding] duration-700 ease-[var(--ease-out-expo)]', folded && !open ? 'pr-0' : 'pr-1')}>House of Ideas</span>
            </span>
          </Link>
        </div>
        <a
          href="/#contact"
          aria-label="Newsletter"
          className={cn(
            'btn btn-gold btn-newsletter pointer-events-auto !h-[var(--bar)] max-sm:!hidden !justify-center opacity-100 transition-[width,padding] duration-700',
            folded ? 'w-[var(--bar)] !gap-0 !px-0' : 'w-[clamp(12.5rem,18vw,14rem)] gap-3.5',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'grid min-w-0 transition-[grid-template-columns,opacity] duration-500',
              folded ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr] opacity-100',
            )}
          >
            <span className="min-w-0 overflow-hidden whitespace-nowrap">Newsletter</span>
          </span>
          <ArrowDownRight size={18} className="!translate-x-0 !bg-transparent !text-ink" />
        </a>
      </header>
      <MenuPanel open={open} close={() => setOpen(false)} />
    </>
  )
}

function MenuPanel({ open, close }: { open: boolean; close: () => void }) {
  const first = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (open) setTimeout(() => first.current?.focus(), 350)
  }, [open])
  return (
    <nav
      id="site-menu"
      aria-label="Site"
      inert={!open}
      className={cn(
        'fixed inset-0 z-[64] overflow-y-auto bg-night-up transition-[clip-path] duration-[900ms] ease-[var(--ease-in-out-quart)]',
        open ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_100%_0_0)]',
      )}
      data-lenis-prevent
    >
      <div className="grid min-h-full grid-cols-1 gap-12 px-[var(--edge)] pt-[calc(var(--bar)+var(--edge)*2)] pb-[var(--edge)] lg:grid-cols-[1fr_380px]">
        <ol className="self-center">
          {NAV.map((n, i) => (
            <li key={n.href} className="border-b hairline">
              <Link
                ref={i === 0 ? first : undefined}
                to={n.href}
                onClick={close}
                className="group flex items-baseline gap-5 py-3 lg:py-4"
                style={{ transitionDelay: open ? `${180 + i * 50}ms` : '0ms' }}
              >
                <span className="t-mono w-8 text-mute">{String(i + 1).padStart(2, '0')}</span>
                <span
                  className={cn(
                    'font-display text-[clamp(32px,min(5vw,8.5vh),76px)] leading-[0.95] font-light tracking-[-0.035em] uppercase transition-[transform,color,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-4 group-hover:text-gold',
                    open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
                  )}
                  style={{ transitionDelay: open ? `${200 + i * 50}ms` : '0ms' }}
                >
                  {n.label}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="flex flex-col justify-end gap-10 border-t hairline pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <LogoMark className="w-24" />
          <div>
            <p className="t-eyebrow mb-3 text-mute">Contact</p>
            <a href={`mailto:${CLUB.email}`} className="block text-lg break-all hover:text-gold">
              {CLUB.email}
            </a>
            <a href={CLUB.whatsapp} className="mt-1 block text-lg hover:text-gold">
              {CLUB.phone}
            </a>
          </div>
          <ul className="grid grid-cols-2 gap-px border hairline bg-[var(--line)]">
            {SOCIALS.map((s) => (
              <li key={s.name} className="bg-night-up">
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-4 hover:bg-bone hover:text-ink">
                  {s.name} <ArrowUpRight size={16} />
                </a>
              </li>
            ))}
          </ul>
          <p className="t-eyebrow text-mute">{CLUB.university}</p>
        </div>
      </div>
    </nav>
  )
}
