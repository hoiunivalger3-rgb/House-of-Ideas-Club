import { ArrowUpRight } from 'lucide-react'
import { useState, type CSSProperties, type ReactElement } from 'react'
import { ROLE_LABELS, type MemberAssignment, type TeamMember } from '../content/teamSnapshot'
import { cldPortrait } from '../lib/cld'
import { cn } from '../lib/cn'
import { getInitials } from '../lib/team'
import { GitHubIcon, InstagramIcon, LinkedInIcon } from './BrandIcons'

export type MemberCardVariant = 'exec' | 'manager' | 'leader' | 'member'

function Avatar({ member, accent, sizeClass }: { member: TeamMember; accent: string; sizeClass: string }) {
  const [failed, setFailed] = useState(false)
  const src = member.photoUrl && !failed ? cldPortrait(member.photoUrl, 480) : ''

  return (
    <div
      className={cn('relative shrink-0 overflow-hidden border hairline bg-night', sizeClass)}
      style={{ borderColor: `color-mix(in srgb, ${accent} 32%, var(--line))` }}
    >
      {src ? (
        <img
          src={src}
          alt={member.fullName}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-105"
        />
      ) : (
        <div
          className="grid h-full w-full place-items-center font-display font-semibold tracking-tight text-white/90"
          style={{
            background: `radial-gradient(circle at 30% 20%, color-mix(in srgb, ${accent} 28%, transparent), transparent 65%), #140f1e`,
          }}
          aria-hidden="true"
        >
          <span>{getInitials(member.fullName)}</span>
        </div>
      )}
    </div>
  )
}

export function MemberSocials({ member, compact = false }: { member: TeamMember; compact?: boolean }) {
  const links = [
    { href: member.linkedinUrl, label: `${member.fullName} on LinkedIn`, icon: <LinkedInIcon size={compact ? 14 : 16} /> },
    { href: member.githubUrl, label: `${member.fullName} on GitHub`, icon: <GitHubIcon size={compact ? 14 : 16} /> },
    { href: member.instagramUrl, label: `${member.fullName} on Instagram`, icon: <InstagramIcon size={compact ? 14 : 16} /> },
  ].filter((l): l is { href: string; label: string; icon: ReactElement } => Boolean(l.href))

  if (!links.length) return null

  return (
    <div className={cn('flex items-center gap-1.5', compact && 'gap-1')}>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'grid place-items-center rounded-full border hairline text-mute transition-colors duration-200 hover:border-gold hover:bg-gold hover:text-ink',
            compact ? 'size-7' : 'size-8',
          )}
        >
          {l.icon}
        </a>
      ))}
    </div>
  )
}

export function MemberCard({
  assignment,
  accent = '#FFD524',
  variant = 'member',
  onSelect,
}: {
  assignment: MemberAssignment
  accent?: string
  variant?: MemberCardVariant
  onSelect: (member: TeamMember) => void
}) {
  const { member, roleLevel, roleTitle } = assignment
  const badge = roleTitle || ROLE_LABELS[roleLevel]
  const style = { '--c': accent } as CSSProperties

  if (variant === 'exec') {
    return (
      <article
        style={style}
        onClick={() => onSelect(member)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(member))}
        role="button"
        tabIndex={0}
        className="group flex flex-col gap-6 border hairline bg-night-up/75 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--c)] sm:flex-row sm:items-center sm:p-6"
      >
        <Avatar member={member} accent={accent} sizeClass="aspect-square w-full text-3xl sm:w-36 md:w-44" />
        <div className="min-w-0 flex-1">
          <p className="t-eyebrow inline-flex items-center gap-2" style={{ color: accent }}>
            <span className="size-1.5 rounded-full" style={{ background: accent }} aria-hidden="true" />
            {badge}
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white md:text-3xl">{member.fullName}</h3>
          {member.bio && <p className="mt-3 line-clamp-3 text-sm text-bone/75">{member.bio}</p>}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <MemberSocials member={member} />
            <span className="t-mono inline-flex items-center gap-1 text-xs text-mute transition-colors group-hover:text-gold">
              Profile <ArrowUpRight size={14} />
            </span>
          </div>
        </div>
      </article>
    )
  }

  if (variant === 'manager') {
    return (
      <article
        style={style}
        onClick={() => onSelect(member)}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(member))}
        role="button"
        tabIndex={0}
        className="group flex items-center gap-4 border hairline bg-night-up/75 p-4 backdrop-blur-sm transition-colors duration-300 hover:border-[var(--c)] sm:gap-5 sm:p-5"
      >
        <Avatar member={member} accent={accent} sizeClass="size-20 text-xl sm:size-24 sm:text-2xl" />
        <div className="min-w-0 flex-1">
          <p className="t-eyebrow inline-flex items-center gap-2" style={{ color: accent }}>
            <span className="size-1.5 rounded-full" style={{ background: accent }} aria-hidden="true" />
            {badge}
          </p>
          <h4 className="mt-1 truncate font-display text-xl font-bold tracking-tight text-white sm:text-2xl">{member.fullName}</h4>
          {member.bio && <p className="mt-1.5 line-clamp-2 text-sm text-mute">{member.bio}</p>}
          <div className="mt-3 flex items-center justify-between gap-3">
            <MemberSocials member={member} compact />
            <span className="t-mono inline-flex items-center gap-1 text-xs text-mute transition-colors group-hover:text-white">
              View <ArrowUpRight size={13} />
            </span>
          </div>
        </div>
      </article>
    )
  }

  const isLeader = variant === 'leader'

  return (
    <article
      style={
        isLeader
          ? ({ '--c': accent, borderColor: `color-mix(in srgb, ${accent} 45%, transparent)` } as CSSProperties)
          : style
      }
      onClick={() => onSelect(member)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(member))}
      role="button"
      tabIndex={0}
      className={cn(
        'group flex items-center gap-3.5 border p-3 transition-colors duration-300',
        isLeader
          ? 'bg-night-up/90 hover:border-[var(--c)]'
          : 'hairline bg-night/55 hover:border-[var(--c)]',
      )}
    >
      <Avatar
        member={member}
        accent={accent}
        sizeClass={isLeader ? 'size-14 text-base' : 'size-11 text-sm'}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-semibold text-white sm:text-[15px]">{member.fullName}</p>
        <p className="t-mono truncate text-[11px] uppercase tracking-[0.04em]" style={{ color: isLeader ? accent : 'var(--color-mute)' }}>
          {badge}
        </p>
      </div>
      <MemberSocials member={member} compact />
    </article>
  )
}
